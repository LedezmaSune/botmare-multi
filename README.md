<h1 align="center">🦊 BotMaRe Multi-Bot PRO</h1>

<p align="center">
  <strong>Infraestructura Enterprise para la gestión centralizada, dinámica y silenciosa de múltiples instancias de WhatsApp con IA.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Next.js%20(App%20Router)-16-000000?logo=nextdotjs" alt="Next.js"/>
  <img src="https://img.shields.io/badge/PM2-Native%20API-2B037A?logo=pm2" alt="PM2"/>
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Networking-Stealth%20Tunnels-06b6d4" alt="Tunnels"/>
</p>

---

## 🚀 La Revolución: Arquitectura Dinámica y Profesional

**BotMaRe Multi-Bot PRO** transforma la gestión de bots en una experiencia SaaS completa. A diferencia de las versiones manuales, este ecosistema permite una orquestación total desde una interfaz web premium, eliminando la necesidad de tocar la terminal para el día a día.

### 💎 Innovaciones de esta Versión:
1.  **Gestión Dinámica de Bots:** Crea, clona desde GitHub o elimina instancias de WhatsApp en tiempo real directamente desde el Dashboard. Sin reiniciar el servidor manualmente.
2.  **Stealth Tunneling (Túneles Invisibles):** Los túneles de Cloudflare son gestionados por el **Manager API** de forma silenciosa. Se acabaron las ventanas negras de CMD parpadeando; ahora todo ocurre en segundo plano.
3.  **Sincronización con GitHub:** Despliega bots directamente desde sus repositorios. El Manager se encarga del clonado y la configuración inicial.
4.  **Panel de Mantenimiento Maestro:** Actualiza el motor central (Git Pull + NPM Install) y realiza reinicios maestros desde la nueva pestaña de **SISTEMA**.

---

## ✨ Características Principales

| Característica | Descripción |
| :--- | :--- |
| 🤖 **Multi-Instancia Dinámica** | Añade nuevos bots indicando nombre, puerto y repositorio opcional. El sistema los orquestará automáticamente. |
| 🕵️ **Red Silenciosa** | Túneles de Cloudflare gestionados centralizadamente con `windowsHide: true`. Operación 100% limpia. |
| 📊 **Métricas en Tiempo Real** | Monitoreo de memoria, CPU y estado de conexión para cada instancia desde un solo panel. |
| 🔒 **Aislamiento Total** | Cada bot corre en su propio proceso aislado, con almacenamiento de sesión y bases de datos independientes. |
| 🧠 **IA Multiproveedor** | Failover inteligente entre Groq, Gemini, OpenAI, DeepSeek y OpenRouter. |
| 🛠️ **Auto-Recuperación** | Si el servidor se reinicia, el Manager levanta automáticamente los bots y sus túneles correspondientes. |

---

## 🛠️ Instalación y Despliegue Rápido

### Paso 1 — Requisitos
- Node.js 18+ instalado.
- Git instalado en el sistema.
- PM2 instalado globalmente (`npm install pm2 -g`).

### Paso 2 — Configuración
1.  Clona este repositorio.
2.  Configura el archivo `.env` en la raíz (usa `.env.example` como guía).
3.  Ejecuta `manager.bat` y selecciona la opción **[ 1 ] INSTALACION Y SETUP**.

### Paso 3 — Lanzamiento
- Desde `manager.bat`, selecciona la opción **[ 2 ] INICIAR TODO**.
- Accede a tu panel en: **`http://localhost:9000`**

---

## 📁 Estructura del Ecosistema

```
botmare-multi/
├── dashboard/            # Frontend Next.js (Dashboard Premium)
├── manager-api/          # 🧠 El Cerebro: Orquestador, Túneles y API
│   └── admin-one/        # Interfaz administrativa estática optimizada
├── bot-engine/           # Motor core del bot (Soporta múltiples instancias)
├── storage/              # 📦 El corazón de los datos (Aislado)
│   ├── instances/        # Datos de sesión, auth y settings por bot
│   ├── data/             # Configuración dinámica del registro de bots
│   └── logs/             # Registros de PM2 por instancia
├── manager.bat           # Panel de control rápido para Windows
└── ecosystem.config.js   # Definición dinámica de procesos PM2
```

---

## 🛡️ Seguridad y Mantenimiento
- **Sesiones:** Las sesiones de WhatsApp se guardan en `storage/instances/` y están excluidas de Git por seguridad.
- **Master Key:** Todas las operaciones sensibles requieren la `MASTER_API_KEY` definida en tu `.env`.
- **Actualizaciones:** Usa el botón "Sincronizar Motor" en el Dashboard para mantener tu bot al día con las últimas mejoras del repositorio oficial.

---

<p align="center">
  Desarrollado con ❤️ por <strong><a href="https://github.com/LedezmaSune">LedezmaSune</a></strong><br/>
  <strong>BotMaRe Multi-Bot PRO</strong> — La evolución definitiva de la automatización. 🦊
</p>
