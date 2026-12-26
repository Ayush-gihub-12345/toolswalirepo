// Well-known game titles, names only (plain text, no artwork, sizes or other publisher data).
// Used so the game search suggests names without any external service. Anything missing can be pinned by typing it.
const RAW = `
Grand Theft Auto V|Grand Theft Auto VI|Red Dead Redemption 2|Red Dead Redemption|Max Payne 3|Bully|L.A. Noire|Manhunt
The Witcher 3: Wild Hunt|Cyberpunk 2077|Elden Ring|Dark Souls III|Dark Souls Remastered|Sekiro: Shadows Die Twice|Bloodborne|Armored Core VI
Baldur's Gate 3|Divinity: Original Sin 2|Starfield|Skyrim|The Elder Scrolls V: Skyrim|The Elder Scrolls IV: Oblivion|Fallout 4|Fallout: New Vegas|Fallout 76
God of War|God of War Ragnarök|Horizon Zero Dawn|Horizon Forbidden West|Ghost of Tsushima|Spider-Man Remastered|Marvel's Spider-Man 2|Ratchet & Clank: Rift Apart
The Last of Us Part I|The Last of Us Part II|Uncharted 4: A Thief's End|Death Stranding|Death Stranding 2|Returnal|Demon's Souls|Gran Turismo 7
Call of Duty: Modern Warfare III|Call of Duty: Black Ops 6|Call of Duty: Warzone|Call of Duty: Modern Warfare II|Battlefield 2042|Battlefield V|Battlefield 1|Battlefield 4
Counter-Strike 2|Valorant|Apex Legends|Fortnite|PUBG: Battlegrounds|Battlegrounds Mobile India|Free Fire|Rainbow Six Siege|Overwatch 2|Team Fortress 2
Destiny 2|Halo Infinite|Halo: The Master Chief Collection|Gears 5|Forza Horizon 5|Forza Horizon 4|Forza Motorsport|Microsoft Flight Simulator
FIFA 23|EA Sports FC 24|EA Sports FC 25|eFootball|PES 2021|NBA 2K24|NBA 2K25|Madden NFL 24|WWE 2K24|UFC 5|F1 24|F1 23|Need for Speed Unbound|Need for Speed Heat|Need for Speed Most Wanted
Assassin's Creed Valhalla|Assassin's Creed Odyssey|Assassin's Creed Origins|Assassin's Creed Mirage|Assassin's Creed Shadows|Far Cry 6|Far Cry 5|Far Cry 3|Watch Dogs 2|Watch Dogs: Legion|The Division 2|Ghost Recon Breakpoint
Resident Evil 4|Resident Evil Village|Resident Evil 2|Resident Evil 3|Devil May Cry 5|Monster Hunter: World|Monster Hunter Rise|Monster Hunter Wilds|Street Fighter 6|Tekken 8|Mortal Kombat 1|Mortal Kombat 11
Final Fantasy VII Remake|Final Fantasy VII Rebirth|Final Fantasy XVI|Final Fantasy XIV|Kingdom Hearts III|Persona 5 Royal|Persona 3 Reload|Dragon Quest XI|Dragon Ball: Sparking! Zero|Naruto Storm 4
Hogwarts Legacy|Dying Light 2|Dying Light|Dead Space|Alan Wake 2|Control|Hellblade: Senua's Sacrifice|A Plague Tale: Requiem|Metro Exodus|Stalker 2|Hades|Hades II
The Legend of Zelda: Breath of the Wild|The Legend of Zelda: Tears of the Kingdom|Super Mario Odyssey|Super Mario Bros. Wonder|Mario Kart 8 Deluxe|Super Smash Bros. Ultimate|Animal Crossing: New Horizons|Pokémon Scarlet|Pokémon Violet|Pokémon Legends: Arceus
Metroid Dread|Kirby and the Forgotten Land|Splatoon 3|Xenoblade Chronicles 3|Fire Emblem: Three Houses|Pikmin 4|Luigi's Mansion 3|Donkey Kong Country: Tropical Freeze
Minecraft|Terraria|Stardew Valley|Roblox|Among Us|Fall Guys|Rocket League|Genshin Impact|Honkai: Star Rail|Wuthering Waves|Zenless Zone Zero
Cities: Skylines|Cities: Skylines II|Planet Zoo|Planet Coaster|Two Point Hospital|Civilization VI|Civilization VII|Age of Empires II|Age of Empires IV|Total War: Warhammer III|Crusader Kings III|Stellaris|Hearts of Iron IV
The Sims 4|Euro Truck Simulator 2|American Truck Simulator|Farming Simulator 22|Farming Simulator 25|Kerbal Space Program|Subnautica|No Man's Sky|Satisfactory|Factorio|Raft|Valheim|Palworld|ARK: Survival Evolved
Left 4 Dead 2|Half-Life 2|Half-Life: Alyx|Portal 2|Dota 2|League of Legends|Lost Ark|Path of Exile|Path of Exile 2|Diablo IV|Diablo III|World of Warcraft|Hearthstone|StarCraft II|Warcraft III: Reforged
Sea of Thieves|Grounded|Deep Rock Galactic|Helldivers 2|Lethal Company|Phasmophobia|Dead by Daylight|Content Warning|Among the Sleep|Outlast|Amnesia: The Bunker
Hollow Knight|Celeste|Cuphead|Ori and the Will of the Wisps|Dead Cells|Vampire Survivors|Slay the Spire|Balatro|Undertale|Disco Elysium|Hades|Blasphemous
Mass Effect Legendary Edition|Dragon Age: Inquisition|Dragon Age: The Veilguard|Star Wars Jedi: Survivor|Star Wars Jedi: Fallen Order|Star Wars Battlefront II|Star Wars Outlaws|Batman: Arkham Knight|Batman: Arkham City|Mortal Shell
Tomb Raider|Rise of the Tomb Raider|Shadow of the Tomb Raider|Hitman 3|Hitman: World of Assassination|Sleeping Dogs|Saints Row|Just Cause 4|Mafia: Definitive Edition|Mafia III|Payday 3|Payday 2
Wolfenstein II: The New Colossus|Doom Eternal|Doom (2016)|Quake|Borderlands 3|Borderlands 2|Tiny Tina's Wonderlands|Bioshock Infinite|Titanfall 2|Crysis Remastered|Prey|Dishonored 2|Deathloop
Lies of P|Black Myth: Wukong|Wo Long: Fallen Dynasty|Nioh 2|Ghostwire: Tokyo|Atomic Heart|Remnant II|Lords of the Fallen|Hi-Fi Rush|Sifu|Stray|It Takes Two|A Way Out|Unravel Two
Football Manager 2024|Football Manager 2025|Madden NFL 25|NHL 24|MLB The Show 24|Tony Hawk's Pro Skater 1 + 2|Skate 3|Wreckfest|Dirt Rally 2.0|Assetto Corsa|Assetto Corsa Competizione|iRacing|Gran Turismo Sport|Project Cars 2|The Crew Motorfest
`;

export const GAME_TITLES = [...new Set(RAW.split(/[\n|]/).map((s) => s.trim()).filter(Boolean))];
