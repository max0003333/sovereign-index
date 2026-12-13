import { Region, SoftPowerCultureBreakdown, SoftPowerPillars } from '../types';

interface CuratedSoftPowerEntry {
  cinema: [number, string];
  music: [number, string];
  sports: [number, string];
  tourism: [number, number, string]; // [score, annualVisitorsM, highlights]
  cuisineEdu: [number, string];
  digitalBrands: [number, string];
  isCulturalCinemaHub?: boolean;
  hubLabel?: string;
}

// Curated baseline profiles for 52 major cultural, entertainment, sports, tourism & brand nations
const CURATED_SOFT_POWER: Record<string, CuratedSoftPowerEntry> = {
  USA: {
    cinema: [99, 'Hollywood studios, Netflix/Disney+ global streaming, Oscars & blockbuster franchises'],
    music: [98, 'Pop, Hip-Hop, R&B, Rock, Jazz, Grammys & world-leading touring artists'],
    sports: [96, 'NBA, NFL, MLB, Olympics medal leader & 2026 FIFA World Cup co-host'],
    tourism: [92, 72.4, 'New York, Grand Canyon, Disney parks, Golden Gate Bridge & Las Vegas'],
    cuisineEdu: [96, 'Harvard, MIT, Stanford, English global reach & worldwide casual/fusion dining'],
    digitalBrands: [99, 'Apple, Google, Microsoft, Meta, Nike, Coca-Cola & AAA gaming studios'],
    isCulturalCinemaHub: true,
    hubLabel: 'Hollywood & Global Media Hub',
  },
  GBR: {
    cinema: [94, 'British Cinema, BBC, James Bond, Harry Potter, Pinewood Studios & BAFTA'],
    music: [96, 'The Beatles, Adele, Ed Sheeran, rock/electronic heritage & Glastonbury'],
    sports: [95, 'English Premier League, Wimbledon, Formula 1 teams, Rugby & Cricket'],
    tourism: [90, 38.6, 'London landmarks, Buckingham Palace, Stonehenge, Edinburgh & Lake District'],
    cuisineEdu: [95, 'Oxford, Cambridge, Imperial College & global English language influence'],
    digitalBrands: [87, 'Rolls-Royce, Burberry, ARM, Rockstar North (GTA) & global publishing'],
    isCulturalCinemaHub: true,
    hubLabel: 'British Cinema & BBC Hub',
  },
  FRA: {
    cinema: [93, 'Cannes Film Festival, European arthouse cinema, French New Wave & animation'],
    music: [85, 'French Touch electronic (Daft Punk), chanson, opera & major music festivals'],
    sports: [92, 'FIFA World Cup winners, Tour de France, Roland-Garros & Paris Olympics legacy'],
    tourism: [99, 100.0, 'World #1 destination: Eiffel Tower, Louvre, French Riviera & Versailles'],
    cuisineEdu: [97, 'Haute cuisine, Michelin guide, Francophonie reach & Sorbonne/Sciences Po'],
    digitalBrands: [93, 'LVMH, Chanel, Dior, Hermès, Airbus, L’Oréal & Ubisoft gaming'],
    isCulturalCinemaHub: true,
    hubLabel: 'Cannes & European Cinema Hub',
  },
  JPN: {
    cinema: [95, 'Anime global wave, Studio Ghibli, Akira Kurosawa, Godzilla & manga exports'],
    music: [84, 'J-Pop, anime soundtracks, City Pop revival & vocaloid subculture'],
    sports: [86, 'Baseball (Shohei Ohtani), Judo, Sumo, Olympics & competitive football'],
    tourism: [93, 36.9, 'Tokyo, Kyoto temples, Mount Fuji, Osaka gastronomy & cherry blossom season'],
    cuisineEdu: [94, 'Sushi, ramen, matcha, Michelin-starred cities & University of Tokyo'],
    digitalBrands: [96, 'Nintendo, PlayStation/Sony, Toyota, Uniqlo, Pokémon & Bandai Namco'],
    isCulturalCinemaHub: true,
    hubLabel: 'Anime & Gaming Powerhouse',
  },
  KOR: {
    cinema: [94, 'K-Drama global streaming boom, Parasite, Squid Game & Busan Film Festival'],
    music: [96, 'K-Pop global phenomenon (BTS, BLACKPINK), choreography & fan ecosystems'],
    sports: [84, 'Esports world dominance, Archery, Son Heung-min (football) & Taekwondo'],
    tourism: [84, 16.4, 'Seoul palaces, Jeju Island, Busan coastline & Hallyu cultural tourism'],
    cuisineEdu: [87, 'Korean BBQ, kimchi, street food wave, Hangul learners & KAIST/SNU'],
    digitalBrands: [95, 'Samsung, Hyundai, Kia, LG, K-Beauty, Krafton (PUBG) & Naver Webtoon'],
    isCulturalCinemaHub: true,
    hubLabel: 'K-Culture & K-Drama Hub',
  },
  IND: {
    cinema: [93, 'Bollywood, Tollywood & pan-Indian cinema (world’s largest annual film output)'],
    music: [85, 'Playback film music, Indian classical ragas, Punjabi pop & global fusion'],
    sports: [91, 'Cricket superpower (IPL), Chess grandmasters, Badminton, Kabaddi & Hockey'],
    tourism: [83, 19.2, 'Taj Mahal, Jaipur forts, Kerala backwaters, Goa beaches & spiritual heritage'],
    cuisineEdu: [92, 'Global Indian cuisine, Yoga & Ayurveda, IITs/IIMs & worldwide diaspora'],
    digitalBrands: [84, 'UPI digital stack, Tata, Infosys, TCS, Royal Enfield & booming mobile gaming'],
    isCulturalCinemaHub: true,
    hubLabel: 'Bollywood & Cinema Hub',
  },
  ITA: {
    cinema: [88, 'Cinecittà studios, Venice Film Festival, Italian neorealism & European cinema'],
    music: [84, 'Opera heritage, classical composers, Sanremo & modern European pop/rock'],
    sports: [90, 'Serie A football, Ferrari & Formula 1, MotoGP, cycling & tennis stars'],
    tourism: [97, 65.2, 'Rome Colosseum, Venice canals, Florence Renaissance art & Amalfi Coast'],
    cuisineEdu: [98, 'Pizza, pasta, espresso, gelato, UNESCO sites (#1) & University of Bologna'],
    digitalBrands: [91, 'Ferrari, Lamborghini, Gucci, Prada, Armani, Vespa & industrial design'],
    isCulturalCinemaHub: true,
    hubLabel: 'Italian Cinema & Heritage Hub',
  },
  ESP: {
    cinema: [86, 'Spanish cinema (Almodóvar), global Netflix hits (Money Heist) & San Sebastián'],
    music: [88, 'Flamenco, Spanish pop, global reggaeton collaborations & Ibiza nightlife'],
    sports: [95, 'La Liga (Real Madrid, FC Barcelona), Euro/World Cup winners & tennis greats'],
    tourism: [98, 85.4, 'Barcelona Sagrada Família, Madrid Prado, Andalusia & Balearic Islands'],
    cuisineEdu: [93, 'Tapas, paella, Mediterranean diet, 500M+ Spanish speakers & IE/ESADE'],
    digitalBrands: [82, 'Zara/Inditex, Mango, SEAT, Telefónica & Santander global footprint'],
    isCulturalCinemaHub: true,
    hubLabel: 'Spanish Cinema & Heritage Hub',
  },
  CHN: {
    cinema: [86, 'World’s 2nd largest box office, C-Drama exports, martial arts & sci-fi epics'],
    music: [74, 'Mandopop, traditional guzheng/erhu music & massive domestic live circuits'],
    sports: [92, 'Olympic powerhouse, Table Tennis, Diving, Badminton & Esports leagues'],
    tourism: [86, 65.8, 'Great Wall, Forbidden City, Terracotta Army, Guilin & Shanghai skyline'],
    cuisineEdu: [91, 'Global Chinese culinary traditions, Mandarin reach & Tsinghua/Peking Univ.'],
    digitalBrands: [95, 'TikTok/ByteDance, Tencent/Riot Games, Genshin Impact, BYD, Huawei & Lenovo'],
    isCulturalCinemaHub: true,
    hubLabel: 'C-Drama & Digital Media Hub',
  },
  DEU: {
    cinema: [83, 'Berlinale Film Festival, European cinema co-productions & Babelsberg Studios'],
    music: [86, 'Classical giants (Beethoven, Bach), Berlin electronic/techno & metal rock'],
    sports: [92, 'Bundesliga, 4x FIFA World Cup champions, Formula 1 & Winter Olympics'],
    tourism: [86, 35.1, 'Berlin Wall/museums, Neuschwanstein Castle, Oktoberfest & Black Forest'],
    cuisineEdu: [89, 'Tuition-free research universities (TUM, LMU), bread/brewing & Goethe-Institut'],
    digitalBrands: [94, 'Mercedes-Benz, BMW, Porsche, Adidas, Puma, Bosch, SAP & Siemens'],
    isCulturalCinemaHub: true,
    hubLabel: 'European Film & Design Hub',
  },
  NGA: {
    cinema: [86, 'Nollywood — world’s 2nd largest film producer by volume with pan-African reach'],
    music: [91, 'Afrobeats global explosion (Burna Boy, Wizkid, Rema, Tems) & Lagos sound'],
    sports: [78, 'Super Eagles football, NBA/NFL diaspora stars & track and field athletes'],
    tourism: [54, 1.4, 'Lagos creative scene, Yankari reserve, Calabar Carnival & Osun-Osogbo'],
    cuisineEdu: [74, 'Jollof rice, suya, acclaimed literature (Soyinka, Adichie) & English reach'],
    digitalBrands: [66, 'Flutterwave, Paystack, Lagos fintech ecosystem & African digital creators'],
    isCulturalCinemaHub: true,
    hubLabel: 'Nollywood & Afrobeats Hub',
  },
  BRA: {
    cinema: [80, 'Acclaimed Brazilian cinema (City of God), Globo telenovelas & streaming series'],
    music: [90, 'Samba, Bossa Nova, Funk Carioca, Sertanejo & Rock in Rio festival'],
    sports: [96, '5x FIFA World Cup champions, football culture, Jiu-Jitsu, volleyball & surf'],
    tourism: [81, 6.6, 'Rio de Janeiro Carnival, Christ the Redeemer, Amazon & Iguaçu Falls'],
    cuisineEdu: [82, 'Churrasco, açaí, coffee culture, Lusophone hub & University of São Paulo'],
    digitalBrands: [72, 'Havaianas, Embraer, Nubank, Natura & thriving Latin American gaming market'],
    isCulturalCinemaHub: true,
    hubLabel: 'Carnival, Football & TV Hub',
  },
  MEX: {
    cinema: [85, 'Golden Age cinema, Oscar-winning directors (Cuarón, Iñárritu, del Toro) & TV'],
    music: [88, 'Mariachi, Regional Mexican wave (Peso Pluma), Latin pop & rock en español'],
    sports: [82, 'Boxing champions, Liga MX, Lucha Libre, Formula 1 & 2026 World Cup co-host'],
    tourism: [92, 44.8, 'Cancún, Chichén Itzá, Mexico City museums, Oaxaca & Día de los Muertos'],
    cuisineEdu: [93, 'UNESCO-recognized Mexican cuisine, tacos/mole, UNAM & Spanish media reach'],
    digitalBrands: [73, 'Corona/Modelo, Bimbo, Cemex, América Móvil & Latin streaming production'],
    isCulturalCinemaHub: true,
    hubLabel: 'Latin Cinema & Culinary Hub',
  },
  TUR: {
    cinema: [87, 'Turkish Dizi TV dramas — world’s top-3 scripted TV exporter across 150+ nations'],
    music: [74, 'Anatolian rock, Turkish pop, classical maqam & cross-continental festivals'],
    sports: [79, 'Passionate Süper Lig football, EuroLeague basketball & women’s volleyball'],
    tourism: [94, 56.7, 'Istanbul Hagia Sophia, Cappadocia balloons, Antalya coast & Ephesus'],
    cuisineEdu: [84, 'Kebabs, baklava, Turkish coffee/tea hospitality & growing university hub'],
    digitalBrands: [74, 'Turkish Airlines, Beko, Peak/Dream Games (mobile gaming) & Baykar'],
    isCulturalCinemaHub: true,
    hubLabel: 'Turkish Dizi & TV Hub',
  },
  CAN: {
    cinema: [86, 'TIFF (Toronto), Vancouver/Montreal Hollywood production & acclaimed indie film'],
    music: [90, 'Global pop/R&B superstars (Drake, The Weeknd, Celine Dion, Justin Bieber)'],
    sports: [86, 'Ice Hockey world leader, NBA Raptors, Winter Olympics & 2026 World Cup co-host'],
    tourism: [85, 20.1, 'Banff & Rocky Mountains, Niagara Falls, Vancouver, Quebec City & Northern Lights'],
    cuisineEdu: [89, 'Univ. of Toronto, McGill, UBC, bilingual English/French & multicultural dining'],
    digitalBrands: [84, 'Shopify, Lululemon, Cirque du Soleil, IMAX & major Montreal game studios'],
    isCulturalCinemaHub: true,
    hubLabel: 'Global Film & Music Hub',
  },
  AUS: {
    cinema: [83, 'Australian cinema, global Hollywood talent, Sydney/Gold Coast studios & TV'],
    music: [82, 'AC/DC, Kylie Minogue, Tame Impala, indie rock & vibrant festival circuit'],
    sports: [92, 'Cricket world champions, Australian Open tennis, Olympic swimming & Rugby'],
    tourism: [87, 8.3, 'Sydney Opera House, Great Barrier Reef, Uluru, Melbourne & coastal wildlife'],
    cuisineEdu: [89, 'Top international student destination (Melbourne, ANU, Sydney) & café culture'],
    digitalBrands: [81, 'Canva, Atlassian, Qantas, Aesop, Rip Curl & indie game development'],
    isCulturalCinemaHub: true,
    hubLabel: 'Pacific Film & Sports Hub',
  },
  SWE: {
    cinema: [79, 'Ingmar Bergman legacy, Nordic Noir TV/film & European production craft'],
    music: [91, 'Global pop songwriting powerhouse (ABBA, Max Martin, Avicii, Swedish House Mafia)'],
    sports: [81, 'Ice hockey, athletics (Duplantis), Winter Olympics, tennis & football'],
    tourism: [77, 7.6, 'Stockholm archipelago, Lapland Northern Lights, Gothenburg & design heritage'],
    cuisineEdu: [85, 'Nobel Prizes, fika & New Nordic food, Karolinska Institutet & Uppsala'],
    digitalBrands: [93, 'Spotify, IKEA, Volvo, H&M, Minecraft/Mojang, King & Klarna'],
    isCulturalCinemaHub: true,
    hubLabel: 'Nordic Pop & Gaming Hub',
  },
  THA: {
    cinema: [76, 'Southeast Asian cinema hub, Thai horror/action films & booming BL/drama exports'],
    music: [74, 'T-Pop wave, global K-Pop Thai stars (Lisa) & Bangkok nightlife/festivals'],
    sports: [78, 'Muay Thai global martial art, Badminton champions & Southeast Asian Games'],
    tourism: [94, 35.5, 'Bangkok temples, Phuket, Chiang Mai, Phi Phi Islands & wellness retreats'],
    cuisineEdu: [91, 'World-beloved Thai cuisine (Pad Thai, curries, street food) & hospitality'],
    digitalBrands: [69, 'Red Bull origins, Thai Airways, Chang & regional e-commerce/creative studios'],
    isCulturalCinemaHub: true,
    hubLabel: 'SE Asian Culture & Tourism Hub',
  },
  EGY: {
    cinema: [81, 'Cairo — historic “Hollywood of the Arab World” & Arab television powerhouse'],
    music: [78, 'Umm Kulthum legacy, Arabic pop, Mahraganat & Cairo Opera House'],
    sports: [78, 'African football giant (Al Ahly, Mohamed Salah) & world #1 Squash dominance'],
    tourism: [89, 15.7, 'Pyramids of Giza, Luxor temples, Grand Egyptian Museum & Red Sea resorts'],
    cuisineEdu: [78, 'Al-Azhar & Cairo University, Levantine/Nile cuisine & Arabic media dialect'],
    digitalBrands: [60, 'Regional satellite broadcasting, Cairo tech startups & Suez trade identity'],
    isCulturalCinemaHub: true,
    hubLabel: 'Arab Cinema & Heritage Hub',
  },
  HKG: {
    cinema: [84, 'Iconic martial arts & action cinema heritage (Bruce Lee, Wong Kar-wai, Jackie Chan)'],
    music: [76, 'Cantopop classics, live arenas & cross-Asian music influence'],
    sports: [70, 'Olympic fencing/swimming medals, Hong Kong Sevens rugby & horse racing'],
    tourism: [85, 34.0, 'Victoria Harbour skyline, The Peak, Disneyland & neon street markets'],
    cuisineEdu: [88, 'Dim sum, Cantonese fine dining & top-ranked global universities (HKU, HKUST)'],
    digitalBrands: [82, 'Cathay Pacific, HSBC roots, fintech hub & global commercial branding'],
    isCulturalCinemaHub: true,
    hubLabel: 'Asian Cinema Heritage Hub',
  },
  NLD: {
    cinema: [72, 'International Film Festival Rotterdam, documentary cinema & Dutch animation'],
    music: [85, 'Global EDM/DJ capital (Tiësto, Armin van Buuren, Martin Garrix) & ADE'],
    sports: [88, 'Total Football heritage, Max Verstappen (F1), speed skating & cycling'],
    tourism: [86, 20.5, 'Amsterdam canals, Rijksmuseum, Van Gogh Museum & Keukenhof tulip fields'],
    cuisineEdu: [87, 'Delft, Amsterdam & Leiden universities, Dutch masters art & English fluency'],
    digitalBrands: [90, 'ASML, Philips, Heineken, Booking.com, Adyen, Shell roots & Guerrilla Games'],
  },
  CHE: {
    cinema: [68, 'Locarno Film Festival, European co-productions & alpine film locations'],
    music: [71, 'Montreux Jazz Festival, Lucerne Festival & European classical circuits'],
    sports: [86, 'Roger Federer legacy, alpine skiing, FIFA/IOC headquarters & cycling'],
    tourism: [91, 13.8, 'Swiss Alps, Zermatt/Matterhorn, Interlaken, Lucerne & scenic rail journeys'],
    cuisineEdu: [91, 'ETH Zurich, EPFL, Swiss chocolate/cheese & multilingual hospitality schools'],
    digitalBrands: [93, 'Rolex, Omega, Nestlé, Novartis, Roche, Lindt, Logitech & Swiss banking'],
  },
  ARG: {
    cinema: [79, 'Acclaimed Latin American cinema (Oscar winners) & Buenos Aires theater scene'],
    music: [84, 'Tango heritage, Latin rock/trap wave (Bizarrap) & Teatro Colón opera'],
    sports: [95, '3x FIFA World Cup champions (Messi, Maradona), Polo, Rugby & Basketball'],
    tourism: [82, 7.3, 'Patagonia glaciers, Buenos Aires, Iguazú Falls, Mendoza & Ushuaia'],
    cuisineEdu: [85, 'Asado, Malbec wine, empanadas, Borges literature & University of Buenos Aires'],
    digitalBrands: [73, 'Mercado Libre, Globant, Auth0 roots & strong Latin tech entrepreneurship'],
  },
  COL: {
    cinema: [74, 'Growing Netflix/streaming production hub & acclaimed Latin drama exports'],
    music: [90, 'Global Latin pop/reggaeton leaders (Shakira, Karol G, J Balvin) & salsa/cumbia'],
    sports: [78, 'World-class cycling climbers, football & Olympic weightlifting/BMX'],
    tourism: [80, 6.2, 'Cartagena walled city, Medellín innovation, Coffee Axis & Amazon'],
    cuisineEdu: [78, 'Colombian specialty coffee, Gabriel García Márquez legacy & regional universities'],
    digitalBrands: [66, 'Juan Valdez, Rappi, Bancolombia & expanding Bogotá/Medellín startups'],
  },
  RUS: {
    cinema: [74, 'Classic cinema heritage (Tarkovsky, Mosfilm) & state-backed domestic epics'],
    music: [80, 'Classical giants (Tchaikovsky, Rachmaninoff), Bolshoi Ballet & Mariinsky'],
    sports: [82, 'Historic Olympic power, Ice Hockey, Figure Skating, Chess & MMA fighters'],
    tourism: [66, 8.2, 'Moscow Kremlin, St. Petersburg Hermitage, Lake Baikal & Trans-Siberian rail'],
    cuisineEdu: [78, 'World literature (Tolstoy, Dostoevsky), Russian language & Moscow State Univ.'],
    digitalBrands: [64, 'Telegram origins, Yandex, Kaspersky & Space/Roscosmos heritage'],
  },
  ARE: {
    cinema: [72, 'Dubai & Abu Dhabi blockbuster filming hub, regional media cities & festivals'],
    music: [73, 'Major international touring stop, Arabic pop & Louvre/Saadiyat cultural district'],
    sports: [82, 'Abu Dhabi F1 Grand Prix, UFC Fight Island, DP World Tour golf & IPL/ICC hub'],
    tourism: [95, 28.4, 'Burj Khalifa, Dubai Mall, Palm Jumeirah, Sheikh Zayed Mosque & desert luxury'],
    cuisineEdu: [81, 'Global fine-dining crossroads, NYU Abu Dhabi & international campus hubs'],
    digitalBrands: [87, 'Emirates Airline, Etihad, Emaar, DP World & global luxury/fintech showcase'],
  },
  SAU: {
    cinema: [70, 'Red Sea International Film Festival, AlUla studios & rapid Vision 2030 expansion'],
    music: [70, 'MDLBEAST Soundstorm mega-festival, Khaleeji music & regional concerts'],
    sports: [84, 'Saudi Pro League, Formula 1, Esports World Cup, boxing & 2034 World Cup host'],
    tourism: [86, 29.7, 'Mecca & Medina pilgrimage, AlUla ancient tombs, Diriyah & Red Sea resorts'],
    cuisineEdu: [76, 'Custodianship of Islamic heritage, KAUST research & Arabic cultural leadership'],
    digitalBrands: [80, 'Saudi Aramco, Savvy Games Group, NEOM & sovereign global investments'],
  },
  SGP: {
    cinema: [68, 'Regional Asia-Pacific media hub, Crazy Rich Asians spotlight & indie cinema'],
    music: [72, 'Premier Southeast Asian stadium tour stop (Taylor Swift, Coldplay) & Mandopop'],
    sports: [75, 'Singapore F1 Night Race, Olympic swimming & regional Esports events'],
    tourism: [91, 16.5, 'Marina Bay Sands, Gardens by the Bay, Changi Jewel & Sentosa'],
    cuisineEdu: [92, 'UNESCO hawker cuisine, Michelin dining & top Asian universities (NUS, NTU)'],
    digitalBrands: [90, 'Singapore Airlines, Grab, Sea/Garena, DBS & global smart-city reputation'],
  },
  GRC: {
    cinema: [72, 'Greek Weird Wave (Yorgos Lanthimos), Thessaloniki festival & island shoots'],
    music: [70, 'Rebetiko, Mikis Theodorakis legacy & Mediterranean summer festivals'],
    sports: [78, 'Birthplace of the Olympics, Giannis Antetokounmpo (NBA) & EuroLeague basketball'],
    tourism: [95, 36.0, 'Acropolis/Parthenon, Santorini, Mykonos, Crete & ancient Delphi'],
    cuisineEdu: [86, 'Mediterranean cuisine (olive oil, feta, gyros) & classical philosophy heritage'],
    digitalBrands: [66, 'Global merchant shipping fleets, Aegean Airlines & Korres'],
  },
  PRT: {
    cinema: [71, 'European arthouse cinema & Lisbon/Porto international filming growth'],
    music: [77, 'UNESCO Fado music heritage, NOS Alive & Atlantic cultural festivals'],
    sports: [88, 'Cristiano Ronaldo global icon, Primeira Liga football, surfing (Nazaré) & futsal'],
    tourism: [92, 26.5, 'Lisbon, Porto wine cellars, Algarve beaches, Sintra & Madeira/Azores'],
    cuisineEdu: [84, 'Pastel de nata, port wine, seafood, Lusophone language & Web Summit Lisbon'],
    digitalBrands: [73, 'TAP Air Portugal, Farfetch roots, OutSystems & European digital nomad hub'],
  },
  IRL: {
    cinema: [80, 'Acclaimed Irish actors/directors, Ardmore/Troy studios & global indie prestige'],
    music: [86, 'U2, Enya, Hozier, traditional Celtic folk & vibrant Dublin live music'],
    sports: [81, 'Six Nations Rugby champions, Gaelic Games, golf majors & UFC/boxing'],
    tourism: [84, 11.2, 'Cliffs of Moher, Dublin Temple Bar, Ring of Kerry & Wild Atlantic Way'],
    cuisineEdu: [86, 'Literary giants (Joyce, Yeats, Wilde), Trinity College Dublin & pub culture'],
    digitalBrands: [87, 'Guinness, Ryanair, Primark & European headquarters for global tech giants'],
  },
  AUT: {
    cinema: [72, 'Acclaimed European cinema (Haneke), Viennale & classical film settings'],
    music: [90, 'Vienna Philharmonic, Mozart/Strauss/Beethoven heritage & Salzburg Festival'],
    sports: [82, 'Alpine skiing superpower, Austrian F1 Grand Prix & Red Bull sports empire'],
    tourism: [90, 31.0, 'Vienna imperial palaces, Salzburg, Hallstatt & Tyrolean Alps'],
    cuisineEdu: [84, 'Viennese coffeehouse UNESCO heritage, Sachertorte & University of Vienna'],
    digitalBrands: [82, 'Red Bull, Swarovski, KTM, Glock & precision alpine engineering'],
  },
  BEL: {
    cinema: [75, 'Dardenne brothers, European film co-productions & iconic comics (Tintin, Smurfs)'],
    music: [82, 'Tomorrowland (world’s largest EDM festival), Stromae & Antwerp scene'],
    sports: [84, 'Cycling classics (Tour of Flanders), Red Devils football & Spa-Francorchamps F1'],
    tourism: [82, 9.6, 'Bruges medieval canals, Brussels Grand Place, Ghent & Antwerp'],
    cuisineEdu: [86, 'Belgian chocolate, waffles, UNESCO beer culture, KU Leuven & EU seat'],
    digitalBrands: [80, 'AB InBev, Larian Studios (Baldur’s Gate 3), Solvay & IMEC chips'],
  },
  DNK: {
    cinema: [78, 'Dogme 95, Oscar-winning Danish cinema (Vinterberg) & Nordic Noir series'],
    music: [74, 'Roskilde Festival, pop/indie exports & Copenhagen jazz scene'],
    sports: [81, 'Tour de France champions (Vingegaard), Handball, Badminton & football'],
    tourism: [81, 14.5, 'Copenhagen Nyhavn, Tivoli Gardens, Legoland & Scandinavian cycling culture'],
    cuisineEdu: [86, 'New Nordic cuisine (Noma), hygge lifestyle & University of Copenhagen'],
    digitalBrands: [91, 'LEGO, Novo Nordisk, Maersk, Bang & Olufsen, Carlsberg & Vestas'],
  },
  NOR: {
    cinema: [73, 'Acclaimed Nordic cinema & dramatic fjord settings for global blockbusters'],
    music: [77, 'Kygo, Alan Walker, Aurora, a-ha & world-renowned metal/electronic scenes'],
    sports: [88, 'Winter Olympics #1 all-time medal leader, Erling Haaland, Magnus Carlsen (chess)'],
    tourism: [84, 6.2, 'Western Fjords, Lofoten Islands, Tromsø Northern Lights & Oslo'],
    cuisineEdu: [82, 'Norwegian salmon/seafood exports, Nobel Peace Prize & outdoor friluftsliv'],
    digitalBrands: [80, 'Equinor, Kongsberg, Opera, Helly Hansen & EV transition global model'],
  },
  FIN: {
    cinema: [71, 'Aki Kaurismäki arthouse cinema & Nordic storytelling'],
    music: [77, 'Sibelius classical heritage, metal capital per capita & electronic music'],
    sports: [81, 'Ice hockey champions, Formula 1 legends, rally racing & Winter Olympics'],
    tourism: [79, 5.1, 'Lapland/Santa Claus Village, Northern Lights, Helsinki design & 188,000 lakes'],
    cuisineEdu: [88, 'Global K-12 education benchmark, UNESCO sauna culture & University of Helsinki'],
    digitalBrands: [88, 'Nokia, Supercell (Clash of Clans), Rovio (Angry Birds), Remedy & Kone'],
  },
  POL: {
    cinema: [77, 'Acclaimed Polish cinema (Kieślowski, Pawlikowski) & Łódź Film School'],
    music: [75, 'Frédéric Chopin heritage, classical piano competition & European festivals'],
    sports: [82, 'Tennis (Iga Świątek), Football (Lewandowski), Volleyball & Ski Jumping'],
    tourism: [82, 19.8, 'Kraków Old Town, Warsaw, Gdańsk, Wieliczka Salt Mine & Tatra Mountains'],
    cuisineEdu: [78, 'Pierogi, hearty Central European cuisine & Jagiellonian/Warsaw universities'],
    digitalBrands: [82, 'CD Projekt Red (The Witcher, Cyberpunk 2077), InPost & ElevenLabs roots'],
  },
  TWN: {
    cinema: [78, 'Taiwanese New Cinema (Ang Lee, Hou Hsiao-hsien) & Golden Horse Awards'],
    music: [76, 'Mandopop hub (Jay Chou, Mayday) & indie rock across Chinese-speaking Asia'],
    sports: [75, 'Baseball powerhouse, Olympic badminton/weightlifting & cycling'],
    tourism: [81, 7.9, 'Taipei 101, Taroko Gorge, Jiufen, Alishan & vibrant night markets'],
    cuisineEdu: [86, 'Bubble tea global craze, Din Tai Fung, beef noodle soup & NTU'],
    digitalBrands: [93, 'TSMC, ASUS, Acer, Giant Bicycles, Foxconn & HTC'],
  },
  IDN: {
    cinema: [72, 'Fast-growing Southeast Asian cinema (The Raid, horror hits) & streaming'],
    music: [73, 'Dangdut, gamelan heritage, indie pop & massive Spotify listening market'],
    sports: [78, 'Badminton Olympic legends, Pencak Silat & passionate football fanbase'],
    tourism: [87, 13.9, 'Bali beaches & temples, Borobudur, Komodo Island, Raja Ampat & Jakarta'],
    cuisineEdu: [81, 'Nasi goreng, rendang, satay, batik UNESCO heritage & ASEAN cultural anchor'],
    digitalBrands: [72, 'GoTo/Gojek, Indomie global instant noodles, Traveloka & digital creators'],
  },
  VNM: {
    cinema: [66, 'Emerging Vietnamese cinema, historic film locales & regional TV dramas'],
    music: [68, 'V-Pop wave, viral global dance tracks & traditional water puppetry'],
    sports: [70, 'Passionate ASEAN football, badminton & growing martial arts scene'],
    tourism: [87, 17.6, 'Ha Long Bay, Hoi An, Hanoi Old Quarter, Phu Quoc & Da Nang'],
    cuisineEdu: [86, 'Pho, banh mi, Vietnamese iced coffee & strong STEM education outcomes'],
    digitalBrands: [70, 'VinFast, FPT, Viettel & booming Southeast Asian mobile gaming studios'],
  },
  PHL: {
    cinema: [70, 'Historic Philippine cinema, ABS-CBN/GMA dramas & global animation outsourcing'],
    music: [77, 'OPM, P-Pop wave, karaoke culture & world-renowned vocal talent'],
    sports: [77, 'Boxing icons (Manny Pacquiao), Basketball passion, Billiards & Gymnastics'],
    tourism: [81, 5.9, 'Palawan, Boracay, Cebu diving, Chocolate Hills & warm island hospitality'],
    cuisineEdu: [78, 'Adobo, lechon, global English-speaking diaspora & medical/maritime talent'],
    digitalBrands: [69, 'Jollibee global expansion, GCash, Ayala & massive social media engagement'],
  },
  MYS: {
    cinema: [68, 'Multicultural Malaysian cinema, animation (Upin & Ipin) & Pinewood Iskandar'],
    music: [69, 'Malay/Cantopop/Tamil fusion & Rainforest World Music Festival'],
    sports: [75, 'Badminton powerhouse, Squash legends & Sepang MotoGP circuit'],
    tourism: [88, 25.0, 'Petronas Towers, Penang street food, Langkawi, Borneo rainforests & Malacca'],
    cuisineEdu: [84, 'Nasi lemak, laksa, multicultural heritage & top regional education hub'],
    digitalBrands: [75, 'Petronas, AirAsia, Grab origins & global semiconductor packaging hub'],
  },
  ZAF: {
    cinema: [76, 'Cape Town international film studios, Oscar-winning films & African media hub'],
    music: [83, 'Amapiano global dance wave, Tyla, Black Coffee, jazz & choral traditions'],
    sports: [88, '4x Rugby World Cup champions (Springboks), Cricket & 2010 World Cup legacy'],
    tourism: [84, 8.9, 'Kruger safari, Cape Town Table Mountain, Winelands & Garden Route'],
    cuisineEdu: [80, 'Braai, Cape wines, Nelson Mandela legacy & University of Cape Town'],
    digitalBrands: [74, 'Naspers, Nando’s global brand, MTN, Sasol & African fintech leaders'],
  },
  MAR: {
    cinema: [74, 'Ouarzazate “Hollywood of Africa” desert studios & Marrakech Film Festival'],
    music: [74, 'Gnawa music, Maghreb pop, Raï crossover & Mawazine global festival'],
    sports: [84, 'Historic FIFA World Cup semifinalists, 2030 World Cup co-host & athletics'],
    tourism: [89, 17.4, 'Marrakech souks, Chefchaouen blue city, Fez, Sahara dunes & Casablanca'],
    cuisineEdu: [84, 'Tagine, couscous, mint tea, historic Al-Qarawiyyin & Moorish architecture'],
    digitalBrands: [65, 'Royal Air Maroc, OCP Group, Moroccan argan/artisan crafts & auto exports'],
  },
  JAM: {
    cinema: [64, 'Iconic cultural cinema (The Harder They Come) & Caribbean film shoots'],
    music: [92, 'Birthplace of Reggae, Bob Marley global icon, Ska, Dub & Dancehall'],
    sports: [88, 'World’s sprinting capital (Usain Bolt, Shelly-Ann Fraser-Pryce) & Cricket'],
    tourism: [82, 4.1, 'Montego Bay, Negril, Dunn’s River Falls & Blue Mountains'],
    cuisineEdu: [82, 'Jerk seasoning, Blue Mountain coffee, patties & massive global cultural reach'],
    digitalBrands: [62, 'Red Stripe, Appleton Estate, Sandals Resorts & unmistakable global brand'],
  },
  NZL: {
    cinema: [82, 'Wētā FX, Lord of the Rings/Avatar production hub & acclaimed directors'],
    music: [74, 'Lorde, Crowded House, indie pop & Māori kapa haka performing arts'],
    sports: [87, 'All Blacks Rugby global icon, America’s Cup sailing, Cricket & rowing'],
    tourism: [87, 3.3, 'Milford Sound, Queenstown adventure, Hobbiton, Rotorua & Southern Alps'],
    cuisineEdu: [83, 'Sauvignon Blanc wine, Manuka honey, dairy/lamb & University of Auckland'],
    digitalBrands: [77, 'Air New Zealand, Xero, Allbirds, Rocket Lab & Grinding Gear Games'],
  },
  PER: {
    cinema: [64, 'Growing Andean cinema & international documentary/film locations'],
    music: [71, 'Andean folk, Afro-Peruvian rhythms & Latin pop/cumbia scenes'],
    sports: [69, 'Football passion, surfing coastlines & Pan American Games host'],
    tourism: [87, 3.5, 'Machu Picchu, Cusco, Sacred Valley, Nazca Lines & Amazon rainforest'],
    cuisineEdu: [91, 'World-renowned Peruvian gastronomy (ceviche, Nikkei, top global restaurants)'],
    digitalBrands: [60, 'Inca Kola, Alpaca fashion exports, Latam culinary branding & mining scale'],
  },
  QAT: {
    cinema: [68, 'Doha Film Institute & regional documentary/cultural funding'],
    music: [64, 'Qatar Philharmonic, Museum of Islamic Art concerts & regional events'],
    sports: [86, '2022 FIFA World Cup host, PSG ownership, F1 Grand Prix & MotoGP'],
    tourism: [83, 5.1, 'Doha skyline, Museum of Islamic Art, Souq Waqif & luxury stopover hub'],
    cuisineEdu: [78, 'Education City international campuses & Al Jazeera global broadcasting'],
    digitalBrands: [84, 'Qatar Airways, BeIN Sports, QatarEnergy & global sovereign investments'],
  },
  ISR: {
    cinema: [73, 'Acclaimed TV drama formats adapted globally (Homeland, Euphoria, Fauda)'],
    music: [72, 'Eurovision winners, Mediterranean pop, psytrance & Tel Aviv indie scene'],
    sports: [70, 'EuroLeague basketball (Maccabi Tel Aviv), Judo & Olympic gymnastics'],
    tourism: [72, 2.8, 'Jerusalem historic sites, Tel Aviv beaches, Dead Sea & Masada'],
    cuisineEdu: [84, 'Technion, Hebrew University, Nobel laureates & Levantine/Mediterranean food'],
    digitalBrands: [88, 'Waze, Mobileye, Wix, Check Point, Monday.com & Playtika gaming'],
  },
  KEN: {
    cinema: [64, 'Nairobi creative studios, East African film & wildlife documentary hub'],
    music: [71, 'Benga, Gengetone, Afropop (Sauti Sol) & East African music scene'],
    sports: [86, 'Global long-distance running & marathon dominance (Eliud Kipchoge), Rugby 7s'],
    tourism: [83, 2.4, 'Maasai Mara Great Migration, Amboseli, Diani Beach & Mount Kenya'],
    cuisineEdu: [72, 'Kenyan specialty coffee & tea, Swahili reach & UN Nairobi hub'],
    digitalBrands: [72, 'M-Pesa mobile money pioneer, “Silicon Savannah” fintech & Safaricom'],
  },
  PAK: {
    cinema: [71, 'Popular Urdu TV dramas across South Asia & Middle East, Lollywood revival'],
    music: [78, 'Coke Studio Pakistan global hit, Qawwali (Nusrat Fateh Ali Khan) & Sufi rock'],
    sports: [82, 'Cricket superpower (PSL), historic Squash & Field Hockey champions'],
    tourism: [66, 1.9, 'Karakoram/K2 peaks, Hunza Valley, Lahore forts & ancient Gandhara sites'],
    cuisineEdu: [76, 'Biryani, karahi, South Asian culinary reach & large global diaspora'],
    digitalBrands: [60, 'Global freelance IT talent, textile exports & growing Karachi/Lahore tech'],
  },
};

function clamp(v: number, min = 8, max = 99): number {
  return Math.round(Math.max(min, Math.min(max, v)));
}

function hashOffset(iso3: string, salt: number): number {
  let h = salt;
  for (let i = 0; i < iso3.length; i++) {
    h = (h * 31 + iso3.charCodeAt(i)) % 997;
  }
  return ((h % 13) - 6); // -6 to +6 deterministic variation
}

const REGION_DEFAULTS: Record<
  Region,
  {
    cinema: string;
    music: string;
    sports: string;
    tourism: string;
    cuisineEdu: string;
    digitalBrands: string;
  }
> = {
  Europe: {
    cinema: 'National European cinema, regional film festivals & public broadcasting',
    music: 'European pop, classical conservatory traditions & summer music festivals',
    sports: 'Football leagues, Olympic sports, cycling & European championships',
    tourism: 'Historic old towns, castles, architectural heritage & scenic landscapes',
    cuisineEdu: 'Traditional European cuisine, UNESCO sites & Bologna-process universities',
    digitalBrands: 'Regional industrial brands, design craftsmanship & EU digital startups',
  },
  Asia: {
    cinema: 'Regional cinema, television dramas & growing streaming storytelling',
    music: 'Contemporary Asian pop, traditional folk instruments & cultural festivals',
    sports: 'Football, badminton, martial arts, cricket & Asian Games athletics',
    tourism: 'Ancient temples, mountain/coastal nature & vibrant street markets',
    cuisineEdu: 'Distinctive regional spice traditions, hospitality & expanding universities',
    digitalBrands: 'Regional manufacturing exports, mobile apps & fast-growing digital commerce',
  },
  'North America': {
    cinema: 'Regional film & television production, storytelling & festival circuits',
    music: 'Caribbean/Latin rhythms, folk traditions & contemporary pop crossovers',
    sports: 'Baseball, football, athletics, basketball & regional tournaments',
    tourism: 'Tropical beaches, eco-reserves, colonial towns & cultural festivals',
    cuisineEdu: 'Regional culinary heritage, coffee/tropical produce & bilingual reach',
    digitalBrands: 'Tourism hospitality brands, regional fintech & creative services',
  },
  'South America': {
    cinema: 'Latin American cinema, telenovelas & regional documentary production',
    music: 'Latin rhythms, folk guitar traditions, cumbia & contemporary pop/rock',
    sports: 'Passionate football culture, Copa América, athletics & outdoor sports',
    tourism: 'Andean peaks, rainforest biodiversity, historic plazas & coastal resorts',
    cuisineEdu: 'Rich Latin culinary heritage, coffee/wine & Spanish/Portuguese reach',
    digitalBrands: 'Agri-food exports, regional fintech & growing Latin tech ecosystems',
  },
  'Middle East': {
    cinema: 'Arabic television dramas, regional film festivals & heritage documentaries',
    music: 'Traditional oud/maqam melodies, Arabic pop & cultural arts festivals',
    sports: 'Regional football clubs, equestrian heritage, combat sports & athletics',
    tourism: 'Ancient archaeological heritage, desert landscapes & coastal hospitality',
    cuisineEdu: 'Levantine/Arab culinary traditions, hospitality & regional universities',
    digitalBrands: 'Regional aviation, energy/logistics brands & emerging tech hubs',
  },
  Africa: {
    cinema: 'Growing African cinema, local television dramas & storytelling festivals',
    music: 'Vibrant Afropop, traditional percussion, gospel & regional dance genres',
    sports: 'African football (AFCON), athletics, boxing & community sports',
    tourism: 'Wildlife safaris, national parks, coastlines & living cultural heritage',
    cuisineEdu: 'Rich regional cuisine, oral/literary heritage & multilingual diaspora',
    digitalBrands: 'Mobile-first fintech, artisanal exports & emerging startup hubs',
  },
  Oceania: {
    cinema: 'Pacific storytelling, documentary filmmaking & island production locales',
    music: 'Traditional Pacific vocal harmonies, island reggae & cultural festivals',
    sports: 'Rugby Union/League, Pacific Games, surfing & maritime sports',
    tourism: 'Coral reefs, volcanic islands, marine eco-tourism & island hospitality',
    cuisineEdu: 'Island seafood/tropical cuisine, Polynesian/Melanesian heritage & arts',
    digitalBrands: 'Eco-tourism brands, marine conservation & specialty agricultural exports',
  },
};

export function buildSoftPowerBreakdown(
  iso3: string,
  name: string,
  region: Region,
  softPowerScore: number,
  pillars: SoftPowerPillars,
  perCapitaUsd: number
): SoftPowerCultureBreakdown {
  const curated = CURATED_SOFT_POWER[iso3];
  if (curated) {
    return {
      cinemaEntertainment: {
        score: curated.cinema[0],
        highlights: curated.cinema[1],
      },
      musicPopCulture: {
        score: curated.music[0],
        highlights: curated.music[1],
      },
      globalSports: {
        score: curated.sports[0],
        highlights: curated.sports[1],
      },
      tourismAppeal: {
        score: curated.tourism[0],
        annualVisitorsM: curated.tourism[1],
        highlights: curated.tourism[2],
      },
      cuisineLanguageEdu: {
        score: curated.cuisineEdu[0],
        highlights: curated.cuisineEdu[1],
      },
      digitalGamingBrands: {
        score: curated.digitalBrands[0],
        highlights: curated.digitalBrands[1],
      },
      isCulturalCinemaHub: Boolean(curated.isCulturalCinemaHub),
      hubLabel: curated.hubLabel,
    };
  }

  const defaults = REGION_DEFAULTS[region];
  const baseCulture = pillars.culture;
  const baseEdu = pillars.education;
  const baseTrade = pillars.trade;
  const wealthBonus = perCapitaUsd >= 35000 ? 10 : perCapitaUsd >= 15000 ? 5 : 0;

  const cinemaScore = clamp(baseCulture * 0.78 + softPowerScore * 0.14 + hashOffset(iso3, 11), 10, 72);
  const musicScore = clamp(baseCulture * 0.85 + softPowerScore * 0.1 + hashOffset(iso3, 23), 14, 76);
  const sportsScore = clamp(baseCulture * 0.65 + softPowerScore * 0.25 + hashOffset(iso3, 37), 15, 76);
  const tourismScore = clamp(baseCulture * 0.72 + baseTrade * 0.22 + wealthBonus * 0.4 + hashOffset(iso3, 53), 12, 82);
  const cuisineEduScore = clamp(baseEdu * 0.55 + baseCulture * 0.42 + hashOffset(iso3, 71), 15, 80);
  const digitalBrandsScore = clamp(baseTrade * 0.58 + baseEdu * 0.3 + wealthBonus + hashOffset(iso3, 89), 10, 78);

  // Realistic annual international visitors estimate (millions) scaled from tourism score
  const rawVisitors =
    tourismScore >= 72
      ? 3.2 + (tourismScore - 72) * 0.65
      : tourismScore >= 55
        ? 0.9 + (tourismScore - 55) * 0.14
        : tourismScore >= 38
          ? 0.22 + (tourismScore - 38) * 0.04
          : 0.04 + Math.max(0, tourismScore - 10) * 0.006;

  const annualVisitorsM = Number(rawVisitors.toFixed(rawVisitors >= 1 ? 1 : 2));

  return {
    cinemaEntertainment: {
      score: cinemaScore,
      highlights: `${name} ${defaults.cinema.charAt(0).toLowerCase()}${defaults.cinema.slice(1)}`,
    },
    musicPopCulture: {
      score: musicScore,
      highlights: defaults.music,
    },
    globalSports: {
      score: sportsScore,
      highlights: defaults.sports,
    },
    tourismAppeal: {
      score: tourismScore,
      annualVisitorsM,
      highlights: defaults.tourism,
    },
    cuisineLanguageEdu: {
      score: cuisineEduScore,
      highlights: defaults.cuisineEdu,
    },
    digitalGamingBrands: {
      score: digitalBrandsScore,
      highlights: defaults.digitalBrands,
    },
    isCulturalCinemaHub: false,
  };
}

export function formatVisitors(millions: number): string {
  if (millions >= 10) return `${millions.toFixed(1)}M / yr`;
  if (millions >= 1) return `${millions.toFixed(1)}M / yr`;
  return `${Math.round(millions * 1000)}K / yr`;
}
