# Grupo 2 · Gobierno de Datos, Auditoría y Bloqueo Preventivo de Órdenes

Proyecto de toma de decisiones con aprendizaje no supervisado sobre la base `ecommerce_taller` (MongoDB Atlas).

## Integrantes
- David Santiago Garcia Zorro 202624752.

## Estructura
| Archivo | Descripción |
|---|---|
| `Proyecto_Grupo2_Auditoria.ipynb` | Notebook: pipeline en MongoDB, calidad de datos, Isolation Forest + LOF + DBSCAN, semáforo e impacto |
| `Proyecto_Grupo2_Auditoria.html` | Notebook exportado (se publica con GitHub Pages) |
| `dss_auditoria.py` | Consola de Control y Semáforo de Riesgo (Streamlit) |
| `modelo_auditoria.joblib` | Artefacto del modelo que lee la app |
| `requirements.txt` | Dependencias para Streamlit Community Cloud |

## Decisiones que soporta
1. Umbrales de Aprobación automática / Revisión manual / Bloqueo preventivo.
2. Canales y métodos de pago con doble validación.
3. Reglas de cuarentena de datos antes de reportes financieros.
