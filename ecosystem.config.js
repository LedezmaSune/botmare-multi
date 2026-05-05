module.exports = {
  apps: [
    {
      name: "bot1",
      script: "./bot-engine/node_modules/ts-node/dist/bin.js",
      args: "--transpile-only ./bot-engine/src/index.ts",
      interpreter: "node",
      cwd: ".",
      max_memory_restart: "300M",
      error_file: "./storage/logs/bot1-error.log",
      out_file: "./storage/logs/bot1-out.log",
      env: {
        NODE_ENV: "production",
        PORT: 9001,
        SESSION_NAME: "instance_bot1",
        STORAGE_PATH: "./storage/instances/bot1"
      }
    },
    {
      name: "bot2",
      script: "./bot-engine/node_modules/ts-node/dist/bin.js",
      args: "--transpile-only ./bot-engine/src/index.ts",
      interpreter: "node",
      cwd: ".",
      max_memory_restart: "300M",
      error_file: "./storage/logs/bot2-error.log",
      out_file: "./storage/logs/bot2-out.log",
      env: {
        NODE_ENV: "production",
        PORT: 9002,
        SESSION_NAME: "instance_bot2",
        STORAGE_PATH: "./storage/instances/bot2"
      }
    },
    {
      name: "manager-api",
      script: "./manager-api/index.js",
      instances: 1,
      exec_mode: "fork",
      cwd: ".",
      error_file: "./storage/logs/manager-error.log",
      out_file: "./storage/logs/manager-out.log",
      env: {
        NODE_ENV: "production",
        PORT: 9000
      }
    }
  ]
};
