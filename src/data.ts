import { GameCharacter, GameMap, PlayerStats, SimulationActivity } from './types';

export const INITIAL_CHARACTERS: GameCharacter[] = [
  {
    id: 'chicken',
    name: 'Clucky Chick',
    price: 0,
    unlocked: true,
    color: '#F1C40F', // Bright chicken yellow
    secondaryColor: '#E67E22', // Orange beak
    trailColor: '#FFFFFF', // White feathers
    emoji: '🐔',
    jumpSFX: 'high',
    description: 'The legendary chicken. Flaps her tiny wings and sheds soft white feathers as she leaps towards destiny.'
  },
  {
    id: 'frog',
    name: 'Sir Croaks-a-Lot',
    price: 30,
    unlocked: false,
    color: '#2ECC71', // Green
    secondaryColor: '#27AE60',
    trailColor: '#2ECC71',
    emoji: '🐸',
    jumpSFX: 'low',
    description: 'A distinguished amphibian. Leaves a trail of moist dew particles and rides floating river logs with grace.'
  },
  {
    id: 'robot',
    name: 'Robo-Hop 3000',
    price: 100,
    unlocked: false,
    color: '#95A5A6', // Silver metal
    secondaryColor: '#3498DB', // Neon blue glowing chest
    trailColor: '#00FFFF', // Cyan trail
    emoji: '🤖',
    jumpSFX: 'robotic',
    description: 'Forged in electronic steel. Features micro-thrusters that fire bright neon cyan sparks on every jump.'
  },
  {
    id: 'zombie',
    name: 'Zom-Bunny',
    price: 200,
    unlocked: false,
    color: '#8E44AD', // Brain purple/green
    secondaryColor: '#C0392B', // Glowing red eyes
    trailColor: '#27AE60', // Toxic slime
    emoji: '🧟',
    jumpSFX: 'ghost',
    description: 'A friendly undead companion. Leaves behind trails of toxic green slime and makes bone-rattling leaps.'
  },
  {
    id: 'hotdog',
    name: 'Franky Weenie',
    price: 350,
    unlocked: false,
    color: '#D35400', // Sausage orange
    secondaryColor: '#F39C12', // Yellow mustard striping
    trailColor: '#FF3300', // Ketchup trail
    emoji: '🌭',
    jumpSFX: 'funny',
    description: 'A literal hotdog on the run! Splashes spicy red ketchup droplets and sweet yellow mustard as he rolls forward.'
  },
  {
    id: 'ninja',
    name: 'Shadow Shinobi',
    price: 500,
    unlocked: false,
    color: '#2C3E50', // Ghost black
    secondaryColor: '#BDC3C7', // Silver headband
    trailColor: '#111111', // Ash smoke particles
    emoji: '🥷',
    jumpSFX: 'ninja',
    description: 'Master of stealth. Disappears in puffs of mysterious ash-grey smoke and leaps twice as fast.'
  },
  {
    id: 'astronaut',
    name: 'Major Tom',
    price: 750,
    unlocked: false,
    color: '#ECF0F1', // Spacesuit white
    secondaryColor: '#E74C3C', // Red helmet stripe
    trailColor: '#E8F5E9', // Space cosmic stardust
    emoji: '👩‍🚀',
    jumpSFX: 'high',
    description: 'Lost in galactic orbits. Outfitted with heavy booster packs, leaving stardust trails under partial low gravity.'
  }
];

export const INITIAL_MAPS: GameMap[] = [
  {
    id: 'grassland',
    name: 'Grassland Suburban',
    priceCoins: 0,
    priceSteps: 0,
    unlocked: true,
    theme: 'grassland',
    colors: {
      safeZone: '#2ECC71', // Fresh green
      safeZoneLine: '#27AE60',
      road: '#34495E', // Asphalt grey
      roadStripe: '#F1C40F', // Yellow stripes
      river: '#2980B9', // Deep blue river waters
      railway: '#7F8C8D', // Iron tracks
      railwayWood: '#5C3A21', // Dark wooden sleepers
      sky: '#E0F7FA', // Soft cyan-white sky
      obstacleMain: '#E74C3C', // Red retro cars
      obstacleSub: '#E67E22', // Orange cabs
      text: '#2C3E50'
    },
    obstacleSpeedMin: 1.1,
    obstacleSpeedMax: 2.8,
    description: 'The standard lush green countryside dotted with local asphalt lanes, high-speed regional railways, and flowing blue rivers.'
  },
  {
    id: 'cyberpunk',
    name: 'Neon Cyber Highway',
    priceCoins: 80,
    priceSteps: 1200,
    unlocked: false,
    theme: 'cyberpunk',
    colors: {
      safeZone: '#0F041C', // Deep holographic purple
      safeZoneLine: '#FF007F', // Glowing neon magenta grid lines!
      road: '#15062B', // Dark cyber-highway pavement
      roadStripe: '#00FFFF', // Electric cyan highway markings
      river: '#0C7489', // Glowing cyber-river stream / binary logs
      railway: '#3C165A', // Neon tracks
      railwayWood: '#8000FF', // glowing violet ties
      sky: '#0F041C',
      obstacleMain: '#FF00BF', // Neon pink sports car
      obstacleSub: '#00FF9F', // Electric green hovertrucks
      text: '#FF007F'
    },
    obstacleSpeedMin: 1.4,
    obstacleSpeedMax: 3.5,
    description: 'A synthetic grid city set inside a pitch-black digital realm. Dash past neon hover-vehicles on electric high-speed streams.'
  },
  {
    id: 'volcano',
    name: 'Volcanic Lava Basin',
    priceCoins: 150,
    priceSteps: 2500,
    unlocked: false,
    theme: 'volcano',
    colors: {
      safeZone: '#1F110E', // Charcoal volcanic crust
      safeZoneLine: '#E65100', // Cracking orange magma lines
      road: '#1A0E0C', // Scorched asphalt
      roadStripe: '#D84315', // Molten orange highway stripes
      river: '#FF3D00', // Raging molten lava river
      railway: '#3E2723',
      railwayWood: '#1A0C0A',
      sky: '#1A0805',
      obstacleMain: '#FF9100', // Magma rock trucks
      obstacleSub: '#FF3D00', // Flaming fireball cabs
      text: '#FF3D00'
    },
    obstacleSpeedMin: 1.3,
    obstacleSpeedMax: 3.1,
    description: 'An ancient basalt crater deep inside a magmatic fissure. Leap over floating volcanic glass obsidian logs and avoid fireballs!'
  },
  {
    id: 'snow',
    name: 'Arctic Winter Freeze',
    priceCoins: 250,
    priceSteps: 4000,
    unlocked: false,
    theme: 'snow',
    colors: {
      safeZone: '#F4F7F6', // Crisp white powder snow
      safeZoneLine: '#BDD4E7', // Blue shaded packed ice
      road: '#5D6D7E', // Sleet asphalt
      roadStripe: '#FFFFFF', // Glacial white markings
      river: '#81ECEC', // Freezing glacial river filled with floating ice blocks
      railway: '#475569',
      railwayWood: '#CBD5E1',
      sky: '#E3F2FD',
      obstacleMain: '#3A86C8', // Cold snowy plow trucks
      obstacleSub: '#4FA5E2', // Blue delivery trucks
      text: '#2C3E50'
    },
    obstacleSpeedMin: 0.9,
    obstacleSpeedMax: 2.5,
    description: 'A frozen tundra blanketed in thick frost. Dodge swift salt-sprayer snowplows and balance on sliding pieces of glacial ice!'
  }
];

export const ACTIVITIES: SimulationActivity[] = [
  {
    id: 'stretch',
    name: 'Yoga & Light Stretch',
    description: 'A brief, relaxing stretch to warm your hip joints and prepare your posture before taking on dangerous roads.',
    stepsGranted: 250,
    durationSeconds: 15,
    icon: '🧘'
  },
  {
    id: 'jump_rope',
    name: 'Intense Jump Rope Session',
    description: 'Fast-paced jumping to stimulate step rhythm and boost cardiovascular blood flow rapidly. Pure high-energy step booster!',
    stepsGranted: 600,
    durationSeconds: 30,
    icon: '✨'
  },
  {
    id: 'treadmill',
    name: 'Active Power Jog',
    description: 'Hit the simulated treadmill node to Jog aggressively. Earns high steps with medium workout commitment!',
    stepsGranted: 1500,
    durationSeconds: 60,
    icon: '🏃'
  },
  {
    id: 'marathon',
    name: 'Extreme Mini Marathon',
    description: 'An endurance test! Keeps your stamina pumping and deposits a massive treasury of steps directly into your bank.',
    stepsGranted: 4000,
    durationSeconds: 120,
    icon: '🏆'
  }
];

export const DEFAULT_STATS: PlayerStats = {
  coins: 10, // Starting bonus
  steps: 120, // Starting walk steps
  totalStepsAllTime: 120,
  totalCoinsEarned: 10,
  highScores: {
    grassland: 0,
    cyberpunk: 0,
    volcano: 0,
    snow: 0
  },
  currentMapId: 'grassland',
  currentCharacterId: 'chicken',
  unlockedCharacterIds: ['chicken'],
  unlockedMapIds: ['grassland']
};
