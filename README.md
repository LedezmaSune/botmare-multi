<h1 align="center">🦊 BotMaRe Multi-Bot</h1>

<p align="center">
  <strong>Infraestructura avanzada para la gestión centralizada de múltiples instancias de WhatsApp con IA.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Next.js%20(App%20Router)-16-000000?logo=nextdotjs" alt="Next.js"/>
  <img src="https://img.shields.io/badge/PM2-Production-2B037A?logo=pm2" alt="PM2"/>
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/License-ISC-blue" alt="License"/>
</p>

---

## 🚀 La Evolución: Arquitectura Multi-Bot

**BotMaRe Multi-Bot** es el siguiente nivel en automatización. A diferencia de las versiones tradicionales, esta arquitectura permite desplegar, monitorear y gestionar **múltiples bots de WhatsApp independientes** desde un único panel centralizado (Master Dashboard).

### Componentes Core
1.  **Master Dashboard (Next.js 16+):** Una interfaz premium con diseño *Glassmorphism* para controlar todos tus bots.
2.  **Manager API (Express 5):** El orquestador central que maneja el ciclo de vida de cada instancia.
3.  **Bot Engine:** Núcleo optimizado que permite ejecutar múltiples hilos de IA (Groq, Gemini, OpenAI) de forma aislada.
4.  **Storage Hub:** Sistema de archivos estructurado para mantener sesiones (`whatsapp_auth`), logs y configuraciones separadas por bot.

---

## ✨ Características Principales

| Característica | Descripción |
| :--- | :--- |
| 🤖 **Multi-Instancia** | Despliega múltiples bots simultáneamente, cada uno con su propio número y configuración. |
| 🔒 **Aislamiento Total** | Cada bot corre en su propio proceso y tiene su propia base de datos de sesión. |
| 📊 **Master Control** | Panel unificado para ver el estado, logs y consumo de todas las instancias en tiempo real. |
| ⚡ **Gestión con PM2** | Integración nativa con PM2 para asegurar que tus bots nunca se detengan (auto-restart). |
| 🛠️ **Manager Console** | Script profesional (`manager.bat`) para facilitar la instalación y mantenimiento. |
| 🧠 **IA Inteligente** | Soporte para Groq, Gemini, OpenAI, DeepSeek y OpenRouter con failover. |

---

## 🛠️ Instalación y Configuración

### Paso 1 — Clonar el Proyecto
```bash
git clone https://github.com/LedezmaSune/botmare-multi.git
cd botmare-multi
```

### Paso 2 — Configuración Automática (Recomendado)
Ejecuta el archivo **`manager.bat`** en Windows:
1.  Selecciona la opción **[ 1 ] INSTALACION Y SETUP**. Esto instalará todas las dependencias del Dashboard, Manager API y Bot Engine automáticamente.
2.  Configura tus variables en el archivo `.env` en la raíz (puedes basarte en `.env.example`).

### Paso 3 — Iniciar Producción
Desde el mismo **`manager.bat`**:
-   Selecciona la opción **[ 2 ] INICIAR TODO**.
-   Esto arrancará el **Manager API** (Puerto 9000) y las instancias configuradas en `ecosystem.config.js`.

---

## 📁 Estructura del Ecosistema

```
botmare-multi/
├── dashboard/            # Frontend Next.js (Master UI) - Puerto 8000
├── manager-api/          # API Central de Control - Puerto 9000
├── bot-engine/           # Lógica core del bot (compartida por instancias)
├── storage/              # 📦 El corazón de los datos
│   ├── instances/        # Datos aislados de cada bot (auth, settings)
│   ├── bots/             # Binarios y scripts dinámicos
│   ├── logs/             # Registros de salida por instancia
│   └── data/             # Bases de datos globales
├── manager.bat           # Panel de control por consola (Windows)
├── ecosystem.config.js   # Configuración de procesos PM2
└── .gitignore            # Protección de sesiones y credenciales
```

---

## ⚙️ Gestión de Instancias (PM2)

Para los usuarios avanzados, el sistema utiliza **PM2**. Puedes gestionar tus bots con los comandos estándar desde la raíz:

-   **Ver estado:** `npx pm2 list`
-   **Ver logs de un bot:** `npx pm2 logs bot1`
-   **Monitoreo visual:** `npx pm2 monit`

---

## 🏷️ Variables Inteligentes y Personalidad
Cada bot puede tener su propia personalidad configurada desde el dashboard. Además, puedes usar etiquetas dinámicas en tus plantillas:
-   `{NOMBRE}`, `{NOMBRE_PILA}`, `{APELLIDO}`
-   `{FECHA}`, `{HORA_12}`, `{HORA_24}`, `{DIA_SEMANA}`

---

## 🛡️ Seguridad y Buenas Prácticas
-   **Sesiones:** Las sesiones de WhatsApp se guardan localmente en `storage/instances/`. El `.gitignore` está configurado para **nunca** subir estas bases de datos a GitHub.
-   **API Keys:** Mantén tus llaves de IA seguras en el archivo `.env`.

---

<p align="center">
  Desarrollado con ❤️ por <strong><a href="https://github.com/LedezmaSune">LedezmaSune</a></strong><br/>
  <strong>BotMaRe Multi-Bot</strong> — La evolución de la automatización. 🦊
</p>
