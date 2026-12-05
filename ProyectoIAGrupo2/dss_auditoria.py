"""Consola de Control y Semáforo de Riesgo · Grupo 2 · ecommerce_taller"""
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
import streamlit as st

st.set_page_config(page_title="Semáforo de Riesgo de Órdenes", page_icon="🚦", layout="wide")

@st.cache_resource
def cargar():
    return joblib.load(Path(__file__).resolve().parent / "modelo_auditoria.joblib")

art = cargar()
FEATURES = art["features"]
COLOR = {"Verde": "#2ca02c", "Amarillo": "#f2c200", "Rojo": "#d62728"}
ACCION = {"Verde": "Aprobación automática", "Amarillo": "Revisión manual", "Rojo": "Bloqueo preventivo"}

def percentil(ref, s):
    return float(np.searchsorted(ref, s) / len(ref) * 100)

def veredicto(riesgo, entrega, desv_abs, desv_pct, amarillo, rojo):
    if riesgo >= rojo or desv_pct > 0.05:
        return "Rojo"
    if riesgo >= amarillo or entrega < 0 or desv_abs > 0.01:
        return "Amarillo"
    return "Verde"

# ---------------- Barra lateral: parámetros de política ----------------
st.sidebar.header("⚙️ Política de riesgo")
amarillo = st.sidebar.slider("Umbral Amarillo (revisión)", 50, 99, int(art["umbral_amarillo"]))
rojo = st.sidebar.slider("Umbral Rojo (bloqueo)", amarillo, 100, max(int(art["umbral_rojo"]), amarillo))
costo_rev = st.sidebar.number_input("Costo de revisión manual (USD)", 0.0, 500.0, float(art["costo_revision"]))
pct_fraude = st.sidebar.slider("% de bloqueos que serían pérdida real", 0, 100, int(art["pct_fraude_rojos"] * 100)) / 100

st.title("🚦 Consola de Control y Semáforo de Riesgo")
st.caption("Evaluación en tiempo real de órdenes entrantes con Isolation Forest + LOF · base ecommerce_taller (MongoDB Atlas)")

tab1, tab2, tab3, tab4 = st.tabs(["Evaluar una orden", "Casos auditables", "Canales y pagos", "Impacto y reglas"])

# ---------------- 1. Evaluador ----------------
with tab1:
    c1, c2, c3 = st.columns(3)
    total = c1.number_input("total_orden", 0.0, 1_000_000.0, float(round(art["mediana_total"], 2)), step=10.0)
    suma = c1.number_input("Suma de ítems (cantidad × precio)", 0.0, 1_000_000.0, float(round(art["mediana_total"], 2)), step=10.0)
    n_items = c2.number_input("Ítems distintos en la orden", 1, 50, 2)
    cantidad = c2.number_input("Unidades totales", 1, 500, 3)
    entrega = c3.number_input("tiempo_entrega_dias", -30, 200, 10)
    primera = c3.checkbox("Primera compra del cliente", value=False)
    dias_rec = c3.number_input("Días desde su compra anterior", 0, 3000, 30, disabled=primera)
    canal = c1.selectbox("Canal de venta", art["canales"])
    metodo = c2.selectbox("Método de pago", art["metodos"])

    if st.button("Evaluar orden", type="primary"):
        desv_abs = abs(total - suma)
        desv_pct = desv_abs / max(total, 1.0)
        dias = art["imputacion"]["dias_desde_anterior"] if primera else dias_rec
        fila = pd.DataFrame([{
            "log_total": np.log1p(max(total, 0)), "desv_abs": desv_abs, "desv_pct": desv_pct,
            "n_items": n_items, "cantidad_total": cantidad, "tiempo_entrega_dias": entrega,
            "log_dias_recompra": np.log1p(max(dias, 0)),
        }])[FEATURES]
        X = art["scaler"].transform(fila)
        p_iso = percentil(art["ref_iso"], float(-art["iso"].score_samples(X)[0]))
        p_lof = percentil(art["ref_lof"], float(-art["lof"].score_samples(X)[0]))
        riesgo = (p_iso + p_lof) / 2
        v = veredicto(riesgo, entrega, desv_abs, desv_pct, amarillo, rojo)

        st.markdown(f"<div style='background:{COLOR[v]};padding:18px;border-radius:12px;color:white;font-size:1.6rem;font-weight:700'>"
                    f"{v.upper()} · {ACCION[v]}</div>", unsafe_allow_html=True)

        monto = max(total, suma)   
        m1, m2, m3, m4 = st.columns(4)
        m1.metric("Riesgo (0-100)", f"{riesgo:.1f}")
        m2.metric("Isolation Forest (pct)", f"{p_iso:.1f}")
        m3.metric("LOF (pct)", f"{p_lof:.1f}")
        m4.metric("Monto en riesgo retenido", f"${total:,.2f}" if v == "Rojo" else "$0.00")
        if v == "Amarillo":
            st.info(f"Monto en revisión: ${total:,.2f} · costo estimado de revisión: ${costo_rev:,.2f}")

        motivos = []
        if entrega < 0: motivos.append("tiempo de entrega **negativo** (regla de cuarentena)")
        if desv_abs > 0.01: motivos.append(f"el total no coincide con la suma de ítems (diferencia ${desv_abs:,.2f})")
        top = np.argsort(-np.abs(X[0]))[:3]
        motivos += [f"**{FEATURES[i]}** se aleja {X[0][i]:+.1f} IQR de una orden típica" for i in top]
        st.subheader("¿Por qué?")
        for m in motivos: st.write("• " + m)
        if canal in art["res_canal"].index and art["res_canal"].loc[canal, "doble_validacion"]:
            st.warning(f"El canal **{canal}** está marcado para doble validación.")
        if metodo in art["res_metodo"].index and art["res_metodo"].loc[metodo, "doble_validacion"]:
            st.warning(f"El método de pago **{metodo}** está marcado para doble validación.")

# ---------------- 2. Casos auditables ----------------
with tab2:
    top_casos = art["top_casos"]
    filtro = st.multiselect("Semáforo", ["Rojo", "Amarillo"], default=["Rojo", "Amarillo"])
    st.dataframe(top_casos[top_casos["semaforo"].isin(filtro)], width="stretch", hide_index=True)
    st.download_button("Descargar casos (CSV)", top_casos.to_csv(index=False).encode("utf-8"), "casos_auditables.csv", "text/csv")

# ---------------- 3. Canales y métodos ----------------
with tab3:
    a, b = st.columns(2)
    a.subheader("Por canal de venta")
    a.bar_chart(art["res_canal"][["pct_rojo", "pct_amarillo"]])
    a.dataframe(art["res_canal"], width="stretch")
    b.subheader("Por método de pago")
    b.bar_chart(art["res_metodo"][["pct_rojo", "pct_amarillo"]])
    b.dataframe(art["res_metodo"], width="stretch")
    st.caption("doble_validacion = True cuando la tasa de alerta supera en más de 20 % la media.")

# ---------------- 4. Impacto y reglas ----------------
with tab4:
    k = art["kpis"]
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Órdenes analizadas", f"{k['ordenes']:,}")
    c2.metric("Bloqueos (Rojo)", f"{k['n_rojo']:,}")
    c3.metric("Revisiones (Amarillo)", f"{k['n_amarillo']:,}")
    c4.metric("Monto retenido", f"${k['monto_retenido_rojo']:,.0f}")
    st.metric("Pérdida evitada estimada", f"${k['monto_retenido_rojo'] * pct_fraude:,.0f}",
              help="Supuesto editable en la barra lateral: % de bloqueos que serían pérdida real.")
    st.metric("Costo de revisión manual", f"${k['n_amarillo'] * costo_rev:,.0f}")
    st.markdown("""
**Reglas de cuarentena (antes de reportes financieros):** órdenes con `tiempo_entrega_dias < 0`, total distinto de la suma de ítems,
cliente inexistente o total ≤ 0.

**Limitaciones:** sin etiquetas de fraude, el modelo detecta *rareza*, no fraude comprobado; los costos son supuestos; los umbrales deben recalibrarse con retroalimentación de auditoría.
""")
