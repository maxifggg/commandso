require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const combosPath = path.join(__dirname, 'combos.txt');
const blacklistPath = path.join(__dirname, 'blacklist.json');

function loadCombos() {
  if (!fs.existsSync(combosPath)) return [];
  const raw = fs.readFileSync(combosPath, 'utf8');
  // Separador: una línea con tres guiones ---
  const parts = raw.split(/\r?\n-{3,}\r?\n/).map(s => s.trim()).filter(Boolean);
  return parts;
}

function saveCombos(list) {
  const joined = list.join('\n---\n');
  fs.writeFileSync(combosPath, joined, 'utf8');
}

function loadBlacklist() {
  if (!fs.existsSync(blacklistPath)) return [];
  try { return JSON.parse(fs.readFileSync(blacklistPath, 'utf8')); } catch { return []; }
}

function saveBlacklist(list) {
  fs.writeFileSync(blacklistPath, JSON.stringify(list, null, 2), 'utf8');
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', async () => {
  console.log(`Logged in as ${client.user.tag}`);
  try {
    console.log('Auto-deploying slash commands...');
    const { deployCommands } = require('./deploy-commands');
    await deployCommands();
  } catch (err) {
    console.error('Failed to auto-deploy commands:', err);
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // Verificación de Rol
  const ALLOWED_ROLE_ID = process.env.ALLOWED_ROLE_ID;
  if (ALLOWED_ROLE_ID && !interaction.member.roles.cache.has(ALLOWED_ROLE_ID)) {
    await interaction.reply({ content: 'No tienes permiso.', ephemeral: true });
    return;
  }

  if (interaction.commandName === 'combo') {
    await interaction.deferReply();
    try {
      const combos = loadCombos();
      const blacklist = loadBlacklist();
      const available = combos.filter(c => !blacklist.includes(c));
      if (available.length === 0) {
        const emptyEmbed = new EmbedBuilder()
          .setTitle('🗂️ Sin stock disponible')
          .setDescription('Espera a que Restocken.')
          .setColor('#FF6B6B')
          .setTimestamp();
        await interaction.editReply({ embeds: [emptyEmbed] });
        return;
      }
      // Elegir aleatorio
      const choice = available[Math.floor(Math.random() * available.length)];

      // Enviar la config (formateada)
      const embed = new EmbedBuilder()
        .setTitle('📦 Has comprando Combo Spoof entregado!')
        .setDescription('**🎉 Entregado con exito**')
        .addFields({ name: '', value: choice })
        .setColor('#00C9A7')
        .setFooter({ text: '365 Shop' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      // Quitar del archivo combos y añadir a blacklist
      const newCombos = combos.filter(c => c !== choice);
      saveCombos(newCombos);

      const newBlacklist = loadBlacklist();
      newBlacklist.push(choice);
      saveBlacklist(newBlacklist);
    } catch (err) {
      console.error(err);
      const errorEmbed = new EmbedBuilder()
        .setTitle('⚠️ Error')
        .setDescription('Ocurrió un error al obtener la configuración.')
        .setColor('#FF6B6B')
        .setTimestamp();
      await interaction.editReply({ embeds: [errorEmbed] });
    }
  } else if (['steam', 'rockstar', 'discord'].includes(interaction.commandName)) {
    await interaction.deferReply();
    
    let title = '';
    let color = '';
    let thumbnail = '';
    let serviceName = '';
    let description = '';

    if (interaction.commandName === 'steam') {
      const usuario = interaction.options.getString('usuario');
      const password = interaction.options.getString('password');
      
      serviceName = 'Steam';
      title = `🎉 Felicidades has comprando ${serviceName} Account!`;
      color = '#1b2838'; // Steam Blue/Black
      thumbnail = 'https://media.discordapp.net/attachments/1454017290952511500/1454252819266801885/steam.png?ex=695069fa&is=694f187a&hm=69629ff597654aa2c1cedc615d1e2a9d8cb19e37ee05c70e9ea5a77989a48fec&=&format=png&quality=lossless';
      
      description = `**📩 Username:** ||${usuario}||\n\n**🔒 Password:** ||${password}||\n\n**💌 Muchas gracias por confiar y comprar en 365 Shop. Si dejas Feedback nos ayudaria mucho!**`;
      
    } else if (interaction.commandName === 'rockstar') {
      const cuenta = interaction.options.getString('cuenta');
      const twoFA = interaction.options.getString('2fa') || 'N/A';
      
      serviceName = 'Rockstar';
      title = `🎉 Felicidades has comprando ${serviceName} Account!`;
      color = '#fcaf17'; // Rockstar Orange
      thumbnail = 'https://media.discordapp.net/attachments/1454017290952511500/1454252819862388796/ROCKSTAr.png?ex=695069fa&is=694f187a&hm=91c41fbb0710ebd7e2e0e5c10f1d91bc06bc276133661f50de9153a3330753df&=&format=png&quality=lossless';
      
      description = `**📩 Correo and Password:** ||${cuenta}||\n\n**🔑 2FA:** ||${twoFA}||\n\n**💌 Muchas gracias por confiar y comprar en 365 Shop. Si dejas Feedback nos ayudaria mucho!**`;

    } else if (interaction.commandName === 'discord') {
      const cuenta = interaction.options.getString('cuenta');
      const url = interaction.options.getString('url') || 'https://www.gmx.com/';
      
      serviceName = 'Discord';
      title = `🎉 Felicidades has comprando ${serviceName} Account!`;
      color = '#5865F2'; // Discord Blurple
      thumbnail = 'https://cdn.discordapp.com/attachments/1454017290952511500/1454252818969137325/discord.png?ex=695069fa&is=694f187a&hm=77c5c812782ac6cb559aaab2a60df0972ee2678419374c8cbdbe72e8955133f1&';
      
      description = `**📩 Correo and Password:** ||${cuenta}||\n\n${url}\n\n**💌 Muchas gracias por confiar y comprar en 365 Shop. Si dejas nos ayudaria mucho!**`;
    }

    const embed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(description)
      .setColor(color)
      .setThumbnail(thumbnail)
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }
});

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('ERROR: define DISCORD_TOKEN en .env');
  process.exit(1);
}
client.login(token);