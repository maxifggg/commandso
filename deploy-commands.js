require('dotenv').config();
const { REST, Routes } = require('discord.js');

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

const commands = [
  {
    name: 'combo',
    description: 'Obtiene una configuración desde combos.txt y la elimina/blacklistea'
  },
  {
    name: 'steam',
    description: 'Envía un mensaje formateado estilo Steam',
    options: [
      {
        name: 'usuario',
        description: 'Nombre de usuario',
        type: 3, // STRING
        required: true
      },
      {
        name: 'password',
        description: 'Contraseña',
        type: 3, // STRING
        required: true
      }
    ]
  },
  {
    name: 'rockstar',
    description: 'Envía un mensaje formateado estilo Rockstar Games',
    options: [
      {
        name: 'cuenta',
        description: 'Correo y Contraseña',
        type: 3, // STRING
        required: true
      },
      {
        name: '2fa',
        description: 'Código 2FA (Opcional)',
        type: 3, // STRING
        required: false
      }
    ]
  },
  {
    name: 'discord',
    description: 'Envía un mensaje formateado estilo Discord',
    options: [
      {
        name: 'cuenta',
        description: 'Token o Correo/Pass',
        type: 3, // STRING
        required: true
      },
      {
        name: 'url',
        description: 'Enlace adicional (ej: gmx.com)',
        type: 3, // STRING
        required: false
      }
    ]
  }
];

const rest = new REST({ version: '10' }).setToken(token);

async function deployCommands() {
  if (!token || !clientId || !guildId) {
    console.error('ERROR: define DISCORD_TOKEN, CLIENT_ID y GUILD_ID en .env');
    return;
  }

  try {
    console.log('Registrando comandos...');
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
    console.log('Comandos registrados correctamente.');
  } catch (error) {
    console.error('Error registrando comandos:', error);
  }
}

module.exports = { deployCommands };

// Permitir ejecución directa (node deploy-commands.js)
if (require.main === module) {
  deployCommands();
}