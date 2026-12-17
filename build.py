# Builds index.html for the family website from the chapter data below.
import html, json, re

W = lambda s: "https://en.wikipedia.org/wiki/" + s

GG = lambda n: "great-" * n + "grand"

# Each chapter: id, side, year (for the era dial), era label, kicker, title, sub, img, caption,
# paragraphs, links [(label, url)], places [place ids], ornament key, facts [(big, small)]
CHAPTERS = [
 dict(id="peter-margaret", photos=[('f_pm_children.jpg', "Peter and Maggie with their children, Jim (Hector's Pops) and Judith"), ('f_pm_special.jpg', 'Peter and Maggie, dressed for a special day'), ('f_pm_ritz.jpg', 'At the Ritz for their diamond wedding anniversary'), ('f_pm_smiles.jpg', 'Maggie and Peter, all smiles'), ('f_pm_dayout.jpg', 'A family day out with Maggie and Peter'), ('f_pm_grandchild.jpg', 'Maggie with a new grandchild (Emma or Daniel?)')], side="leech", year=1955, era="Post-war Britain", kicker="Hector's great-grandparents",
  title="The bank manager and his nurse", sub="Peter Leech and Maggie Stubbs", img="ventnor.jpg",
  caption="The hospital on the Undercliff at Ventnor, Isle of Wight: beds out on the balconies, where Peter was a patient and Maggie was his nurse",
  body=[
   "Peter Leech (Hector's great-grandfather) was a Sutton boy, born in the spring of 1928. Maggie Stubbs (Hector's great-grandmother) grew up across the Mersey from Liverpool, in Wallasey. Their two worlds might never have touched. They met on the Isle of Wight.",
   "As a young man Peter fell ill with tuberculosis and was sent to the [[Royal National Hospital for Diseases of the Chest|" + W("Royal_National_Hospital_for_Diseases_of_the_Chest") + "]] at Ventnor. It was a remarkable place: a line of buildings [[more than a quarter of a mile long|https://artsandculture.google.com/asset/the-royal-national-hospital-ventnor-isle-of-wight-b-quinlan-aerofilms-ltd/-AEfIt58GaEUMg]] on the island's sheltered south coast, where every patient had a bedroom of his own looking out to sea. The cure was rest, fresh air and time. [[Patients stayed for months|https://wellcomelibrary.org/moh/report/b18237745/117]], and were allowed up for a few hours a day only as they mended.",
   "Maggie was one of his nurses. She had come down from Wallasey to work there, at a time when [[nurses for chest wards were hard to find|https://wellcomelibrary.org/moh/report/b19787078/19]], because so many people were frightened of catching TB. Peter got better. They were married in Wallasey at the end of 1955 and made their home in Sutton.",
   "Peter spent his working life in banking and became a bank manager. He joined before there was any such thing as NatWest: [[National Westminster Bank|" + W("National_Westminster_Bank") + "]] was made out of older banks and [[opened its doors on 1 January 1970|https://www.natwestgroup.com/heritage/companies/national-westminster-bank-plc.html]], so one New Year's morning he went to work and found a new name over the door. A branch manager then was somebody in his town, the man people came to for advice, who knew their families and decided whether to lend. Peter was proud of the local businesses he helped to get going, and some of the people he lent to became firm friends of his and Maggie's for the rest of their lives.",
   "Maggie, as everyone called her, became head teacher of the local school, St Dunstan's. She was known for her eloquence and her wonderful schoolmarm manner: the girl from Merseyside had grown up to be a picture of English gentlewomanliness.",
   "She lived into her nineties. Their son Jim is Hector's grandfather, his Pops."],
  links=[("Ventnor Botanic Garden, where the hospital stood", W("Ventnor_Botanic_Garden")), ("Tuberculosis in Britain", W("History_of_tuberculosis"))],
  places=["ventnor", "sutton", "wallasey"], orn="lungs",
  facts=[("1955", "married in Wallasey"), ("¼ mile", "of hospital on the cliff"), ("1 Jan 1970", "NatWest opens its doors")]),

 dict(id="wallasey", side="leech", year=1927, era="Between the wars", kicker="Hector's great-great-grandparents",
  title="The girl from Wallasey", sub="Harold Stubbs and Alice Verdin, Maggie's parents", img="wallasey.jpg",
  caption="New Brighton, at the tip of Wallasey, where Maggie grew up looking across the river at Liverpool",
  body=[
   "Margaret Anna Stubbs, always known as Maggie to the family, was born on 14 October 1927, the only child of Harold Stubbs, a clerk, and Alice Verdin (Hector's great-great-grandparents). They had married at Christ Church, Claughton, in Birkenhead in June 1920.",
   "Harold was born in Stafford in 1890, and Stafford was his middle name. That was no coincidence: in this family a child's middle name was the place where they were born, a custom that has come all the way down to Hector. At twenty Harold was [[a clerk in a manufacturer's office|https://www.familysearch.org/ark:/61903/1:1:XW3F-3VD]] on the edge of Chester. Alice was born in Birkenhead in 1892, a boatman's daughter, and at nineteen she was [[a typist for a soap manufacturer|https://www.familysearch.org/ark:/61903/1:1:XW3V-LG8]]. The great soap works at [[Port Sunlight|" + W("Port_Sunlight") + "]], with its model village for the workers, was three miles from her door. Typing was a step up for a boatman's daughter: clean, skilled work in an office, though most firms expected a woman to leave when she married.",
   "Maggie grew up in Wallasey, looking across the river at Liverpool. At the tip of the town was [[New Brighton|" + W("New_Brighton,_Merseyside") + "]], one of the busiest seaside resorts in the north, with its pier, its ballroom and its fairground, and when she was six one of the biggest open-air swimming pools in the world opened on the promenade.",
   "She was eleven when the war came. Wallasey had docks of its own and Liverpool was just over the water, and in 1940 and 1941 the bombs fell on both. Her mother died in 1947, when Maggie was nineteen, and her father in 1952, at home in Dawlish Road. Maggie, still in her twenties, settled his affairs. Soon afterwards she went south to nurse on the Isle of Wight."],
  links=[("New Brighton Lido", W("New_Brighton_Lido")), ("The Liverpool Blitz", W("Liverpool_Blitz"))],
  places=["wallasey", "birkenhead", "portsunlight"], orn="waves", facts=[("1927", "Maggie is born"), ("3 miles", "to the soap works"), ("1934", "the great lido opens")]),

 dict(id="verdin", side="leech", year=1871, era="Victorian Cheshire", kicker="Hector's great-great-great-grandparents and beyond",
  title="The boatmen of the River Weaver", sub="The Verdins of Northwich and Birkenhead, 1764 to 1912", img="weaver.jpg",
  caption="A salt barge on the River Weaver: Hector's great-great-great-great-grandparents were crammed aboard one to be counted on census night, 1871",
  body=[
   "For a hundred and fifty years Maggie's mother's family, the Verdins, worked the rivers of Cheshire, sailing barges loaded with salt.",
   "The first we know of is Theobald Verdon, who married Mary Broome in Liverpool on New Year's Eve 1764. A year later their son John was baptised at Witton, beside Northwich, and [[the register gives Theobald's trade: flatman|https://www.familysearch.org/ark:/61903/1:1:NCCP-ZPJ]].",
   "A flat was the lorry of its day, a broad sailing barge [[about seventy feet long|https://citizan.org.uk/blog/2020/May/20/work-horse-mersey/]] with a flat bottom, so that it could sit on the mud at low tide and float off again. Under Northwich lie thick beds of salt left by an ancient sea. Men boiled it out of brine in huge iron pans, and the flats carried it down the [[River Weaver|" + W("River_Weaver") + "]] and the Mersey to the ships at Liverpool, coming back with coal for the fires.",
   "In the census of 1871 John Verdin (Hector's great-great-great-great-grandfather), aged 32, [[is written down as a captain|https://www.familysearch.org/ark:/61903/1:1:VBNF-ZPF]]. With him are Elizabeth, “Captain's Wife”, and their little boys, William, 6, and John, 5. No street is given, and no wonder: the whole family were crammed aboard their boat that night, squeezed into the little cabin at the stern with its stove, its bunks and its lockers for clothes. The boys would have known the ropes before they could read.",
   "Six-year-old William grew up to be Maggie's grandfather (Hector's great-great-great-grandfather). He settled in Birkenhead, married a bricklayer's daughter, Maggie Lacey, in 1889, and [[was still a flatman in 1911|https://www.familysearch.org/ark:/61903/1:1:XW3V-LGD]], when steam and the railways had taken most of the trade. He died in August 1912, aged 47, the last boatman in the family. His daughter Alice went to work in an office."],
  links=[("Mersey flats", W("Mersey_flat")), ("Lion Salt Works museum", W("Lion_Salt_Works")), ("Anderton Boat Lift", W("Anderton_Boat_Lift"))],
  places=["northwich", "liverpool", "birkenhead"], orn="barge", facts=[("150 years", "on the rivers"), ("70 ft", "a Mersey flat"), ("4", "people in one cabin")]),

 dict(id="stubbs", side="leech", year=1871, era="Victorian Stafford", kicker="Hector's great-great-great-grandparents",
  title="The telegraph boy", sub="John Stubbs and Anna Smallwood, Maggie's grandparents", img="telegraph.jpg",
  caption="A telegraph boy on the run, as John Stubbs was in Stafford at fifteen",
  body=[
   "John Stubbs was born in Stafford in about 1856, a carpenter's son and one of at least eight children. [[At fifteen he was a telegraph messenger|https://www.familysearch.org/ark:/61903/1:1:V5TJ-WZQ]].",
   "[[Telegraph boys were the pick of the messenger world|https://www.gutenberg.org/files/55685/old/55685-h/55685-h.htm]]. They wore a smart uniform with a cap and a pouch on the belt, and when a message came in they ran with it, whatever the weather. A telegram cost a shilling, so people sent one only when it mattered. A telegraph boy at the gate meant a birth, a death or somebody coming home. John must have run past the [[Ancient High House|" + W("Ancient_High_House") + "]], the great timber-framed house on Stafford's main street, a hundred times.",
   "By 1891 he had [[moved indoors as a telegraph clerk|https://www.familysearch.org/ark:/61903/1:1:W3FR-JW2]], tapping out messages in Morse code. Later he went over to the railway, and in 1911 he was [[a railway clerk at Hoole|https://www.familysearch.org/ark:/61903/1:1:XW3F-3VD]], beside Chester station.",
   "His wife, Anna Smallwood, was a railway child, born in about 1852 at [[Crewe|" + W("Crewe") + "]], a town the railway company built out of fields to make its engines. She grew up in Wolverhampton, where her father William (Hector's great-great-great-great-grandfather) [[was a railway carriage examiner|https://www.familysearch.org/ark:/61903/1:1:KDDX-Y1H]]. When a train came in he walked its length, tapping each wheel with a long hammer and listening: a sound wheel rang like a bell, a cracked one gave a dull clunk.",
   "William came from Cheshire craftsmen. In 1851 he was a journeyman carpenter of 25 in his father's house at Betchton. A mile or two away at Hassall, Ann Cooke was at home with her father Ralph (a great-great-great-great-great-grandfather), the village blacksmith, and eight brothers and sisters. Three weeks later William and Ann were married. So Anna's two grandfathers were a carpenter and a blacksmith, and her father spent his working life judging wood and iron."],
  links=[("Telegraph messengers", W("Telegram_messenger")), ("Morse code", W("Morse_code"))],
  places=["stafford", "chester", "crewe", "wolverhampton", "hassall"], orn="morse", facts=[("15", "his age as a telegraph boy"), ("1s", "the price of a telegram"), ("1851", "carpenter weds blacksmith's girl")]),

 dict(id="sutton", side="leech", year=1897, era="Late Victorian Surrey", kicker="Hector's great-great- and great-great-great-grandfathers",
  title="The Leeches of Sutton", sub="George John Leech, house painter, and his son Sydney", img="sutton.jpg",
  caption="New houses going up in Sutton around 1900, painted by George John Leech as the Leeches made Sutton home",
  body=[
   "The Leech name came to Sutton with George John Leech (Hector's great-great-great-grandfather), a house painter, born in Islington in about 1867. [[Sutton|" + W("Sutton,_London") + "]] was turning from a village into a town. The railway had arrived in 1847, and new streets were still going up fifty years later. Every new house needed a painter.",
   "He married a local girl, Charlotte Richenda Root (Hector's great-great-great-grandmother), [[at Sutton on 24 August 1897|https://www.familysearch.org/ark:/61903/1:1:QGZY-C5LW]]. She came from a big Sutton family, with at least nine brothers and sisters.",
   "A painter then made his own paint, mixing white lead with linseed oil, turpentine and colour until it looked right, and put everything on by brush from the top of a ladder. A good man could make cheap pine look like oak and plain plaster look like marble. The lead was poisonous, and winter meant being laid off without pay when it was too wet to work outside.",
   "George John did well enough: by 1911 [[he was a house decorator|https://www.familysearch.org/ark:/61903/1:1:XW8S-339]], hanging wallpaper as well as painting. That year Arthur, 13, Sydney, 11, and Margery, 6, were at home, with Charlotte's sister Agnes, a dressmaker.",
   "Sydney, born George Sydney Leech on 23 October 1899, was Peter's father (Hector's great-great-grandfather). In the summer of 1924 he married Winifred Cook (Hector's great-great-grandmother), the daughter of a Cotswold estate bailiff. How a painter's son from Surrey met a bailiff's daughter from Gloucestershire nobody now remembers, but meet they did, and Winifred came to live in Sutton, and they had three children, Peter, Mary and Audrey. Sydney died in 1980, aged 80, at home at 66 Hillview Road."],
  links=[("Faux painting: oak graining and marbling", W("Faux_painting")), ("Lead paint", W("Lead_paint"))],
  places=["sutton", "islington"], orn="brush", facts=[("1897", "the Leeches marry in Sutton"), ("1847", "the railway reaches Sutton"), ("3", "generations in Sutton")]),

 dict(id="cook", side="leech", year=1901, era="Edwardian country house", kicker="Hector's great-great-great-grandfather",
  title="The man behind the watch", sub="John Cook, butler and estate bailiff at Cherington Park", img="manor.jpg",
  caption="Cherington Park, painted from a photograph of the house, where John Cook rose from butler to running the whole estate",
  body=[
   "Peter had a pocket watch that came to him from his grandfather, who was said to have been the head man at a grand manor house. And the story turned out to be true.",
   "John Cook was born in Cirencester in about 1869. His father died when he was small, and his mother married Bruce Burchell, [[a bootmaker in Tetbury|https://www.familysearch.org/ark:/61903/1:1:W1XY-S6Z]]. By the age of 22 John was in service. He married Emma Compton (Hector's great-great-great-grandmother) in Tetbury on 23 May 1893.",
   "By 1901 [[he was the butler at Cherington Park|https://www.familysearch.org/ark:/61903/1:1:XSDL-58R]], a Cotswold manor house owned by two unmarried sisters, Constance and Gertrude George. A butler looked after the wine and the silver, waited at table, answered the front door and locked up at night. Most butlers had to live in and stay single, but John had his own home in the village with Emma and their girls, Winifred and Ethel.",
   "By 1911 he had moved from the dining room to the land. [[He was the estate bailiff|https://www.familysearch.org/ark:/61903/1:1:X711-K8P]], the man who ran the place day to day: hiring the men, watching over the farms, woods and fences, dealing with the tenants and keeping the accounts. There were farms and plantations, [[a deer park|https://www.british-history.ac.uk/vch/glos/vol11/pp166-168]], and a lake for boating and fishing where poachers were a nuisance.",
   "On census night John and Emma were up at the big house with the sisters and their chauffeur, so Cherington Park had a motor car, and sixteen-year-old Winifred was minding things at home. John died at Cherington on 11 July 1929, when his grandson Peter was a year old. The watch was kept for Peter and given to him when he turned eighteen.",
   "Peter kept it all his life, and on his grandson Daniel's eighteenth birthday he handed it on in the same way. Daniel, now Uncle Adam, has it still: John Cook's pocket watch, passed from hand to hand down four generations."],
  links=[("Cherington, Gloucestershire", W("Cherington,_Gloucestershire")), ("The butler in Edwardian service", W("Butler")), ("Tetbury", W("Tetbury"))],
  places=["cherington", "tetbury", "cirencester"], orn="watch", facts=[("1893", "married in Tetbury"), ("1901", "butler"), ("1911", "estate bailiff")]),

 dict(id="leech-roots", side="leech", year=1709, era="Queen Anne and the first Georges", kicker="Further back · the 1700s",
  title="Cotswold stone and Cheshire salt", sub="The oldest names on the Leech side", img="cotswolds.jpg",
  caption="The Cotswold hills around Tetbury, home to Winifred Cook's family for generations",
  body=[
   "Behind these families stand older ones still: Hector's grandparents many times over, in the days of Queen Anne and the first King Georges.",
   "Winifred Cook's people had lived around Tetbury for generations, in the wool and stone country of the southern Cotswolds. The family tree reaches back to Richard Mann and Sarah Bayly, married in 1709; to Thomas Browning and Elizabeth Price, married at Luckington in 1713; and to William Buckingham and Sarah Exell, married at Hawkesbury in 1727. They lived and worked in villages around Tetbury that still look much as they did. Their work went unrecorded, but in villages like these nearly everyone lived off the land, so they were almost certainly farm workers: ploughing, sowing and harvesting, and minding the sheep whose wool made the Cotswolds rich.",
   "On Maggie's side the river families reach back to Theobald Verdon's wedding in Liverpool in 1764, and to Edward Gandy and Katherine Malbone, married at Witton, beside Northwich, in 1772.",
   "And the Smallwoods and Cookes were carpenters and blacksmiths in Betchton and Hassall, two Cheshire villages a mile or two apart."],
  links=[("The Cotswolds", W("Cotswolds")), ("The Cotswold wool trade", W("Cotswold_sheep"))],
  places=["luckington", "hawkesbury", "tetbury", "northwich"], orn="sheep", facts=[("1709", "oldest Leech-side wedding"), ("1764", "Theobald the flatman marries"), ("300+", "years of family")]),

 dict(id="maurice-celia", photos=[('f_celia_snow.jpg', 'Celia and her sister Judy in the snow at Harrogate, 1941'), ('f_celia_flowers.jpg', 'Celia and her sister Penje gathering flowers at the Norfolk cottage, in a magazine feature'), ('f_happisburgh.jpg', 'Summer at Happisburgh, 1973: Clare and Nick in the sand, with Granny Nancie and Celia behind'), ('f_cottage.jpg', 'Uncle Adam outside the family cottage, Laurel Lodge, where the family spent their holidays and where he went to write his book, The Specialised Mind, between 2016 and 2019')], side="ridgewell", year=1960, era="Post-war holidays", kicker="Hector's great-grandparents",
  title="Maurice and Celia", sub="Maurice Ridgewell and Celia Hunt", img="torquay.jpg",
  caption="Summer by the sea in Torquay, where Celia stepped into the road and met Maurice",
  body=[
   "Maurice Ridgewell and Celia Hunt (Hector's great-grandparents) met on holiday in [[Torquay|" + W("Torquay") + "]]. Maurice was there with his friend Richard, who had a [[Lambretta|" + W("Lambretta") + "]], and Celia with her friend Julie. The girls decided there weren't many men about, so they went looking.",
   "Outside the San Remo Hotel, Celia stepped boldly into the road and said, “May I introduce you to the San Remo Hotel?” Richard took one look and said something like, “This one seems a bit tricky for me. Maybe you'd better handle this one, Maurice.” And that was the start of Maurice and Celia.",
   "Maurice was the son of Reginald Ridgewell, who served in the RAF, and Dorothy Woolmer, a milkman's daughter (Hector's great-great-grandparents). Celia was the daughter of Percy Hunt, a civil servant, and Nancie Hudson, a schoolmaster's daughter, both of Kingston upon Thames (two more of Hector's great-great-grandparents). Their daughter Clare is Hector's grandmother, his Nana.",
   "Maurice made his career in business. He joined a company owned by Americans, worked his way up the ladder, and in the end took over the European side of the business. Over the years he ran businesses of his own as well. He did well!",
   "His great love was tennis. In 1977 he joined St George's Hill Tennis Club in Weybridge, and he was part of the club for more than forty years. He started a group there called the Rabbits, who met every week for friendly games, and for twenty years he and Celia never missed the club's New Year's Eve ball. In the summer of 2026 the club welcomed him back for a visit. He brought along an old photograph of himself being handed a trophy by his friend Janet Ayers, and Janet came down to the courts to see him."],
  links=[("The English Riviera", W("English_Riviera")), ("Lambretta scooters", W("Lambretta"))],
  places=["torquay", "weybridge"], orn="tennis", facts=[("Torquay", "where they met"), ("1977", "joins the tennis club"), ("40+ years", "with the Rabbits")]),

 dict(id="reginald-dorothy", photos=[('f_dorothy_daniel.jpg', 'Dorothy in old age, with her great-grandson Daniel, now Uncle Adam')], side="ridgewell", year=1931, era="Between the wars", kicker="Hector's great-great-grandparents",
  title="The gardener's son and the milkman's daughter", sub="Reginald Ridgewell and Dorothy Woolmer, Maurice's parents", img="raf.jpg",
  caption="RAF ground crew in the 1930s, the life Reginald and Dorothy followed from station to station",
  body=[
   "Reginald Ridgewell was born in 1905, the son of a royal parks gardener (Hector's great-great-great-grandfather). Dorothy Woolmer was born in February 1908, a milkman's daughter from Leytonstone (the milkman is another of Hector's great-great-great-grandfathers).",
   "Both lost a parent young. Reginald's mother had died by the time he was six, and he was brought up in Clapham by his father and his big sister Florence. Dorothy was thirteen when her father died, ten days before Christmas. They married in east London in the summer of 1931. He was 26 and she was 23.",
   "Reginald served in the ranks of the [[RAF|" + W("Royal_Air_Force") + "]], a service younger than he was: it was formed in 1918, when he was thirteen. Most of the Air Force worked on the ground, mending engines, patching wings, driving lorries and keeping the stores, and moved from station to station every few years with their families following.",
   "When war was declared in September 1939, Dorothy was keeping house at [[10 Homeland Road|https://www.familysearch.org/en/tree/person/details/GZK3-M4S]] in [[King's Lynn|" + W("King%27s_Lynn") + "]], in Norfolk. The county was full of airfields, and the RAF stations at [[Marham|" + W("RAF_Marham") + "]] and Bircham Newton were both a short drive from the town.",
   "Reginald died in Surrey in 1986. Dorothy lived to ninety and died in 1998, and Emma still remembers her. She was born a few months before the first aeroplane flight in Britain, when milk still came round in a can, and she lived to see men walk on the moon."],
  links=[("RAF Bircham Newton", W("RAF_Bircham_Newton")), ("The 1939 Register", "https://www.nationalarchives.gov.uk/help-with-your-research/research-guides/1939-register/")],
  places=["clapham", "kingslynn", "marham"], orn="plane", facts=[("1918", "the RAF is born"), ("1931", "Reginald marries Dorothy"), ("1969", "Dorothy watches the Moon landing")]),

 dict(id="john-ridgewell", side="ridgewell", year=1911, era="Coronation summer", kicker="Hector's great-great-great-grandfather",
  title="The gardener in the royal parks", sub="John Ridgewell, St James's Park and Green Park", img="crocuses.jpg", img2="gardens.jpg",
  caption="Crocuses in St James's Park, 1906, and the gardens in front of Buckingham Palace, 1907, by Lady Victoria Manners: John Ridgewell's park",
  body=[
   "John Ridgewell, Reginald's father, was baptised in the Essex village of Radwinter in May 1866 and [[started work as a farm boy|https://www.familysearch.org/ark:/61903/1:1:Q27D-JSBG]]. Farm wages were poor and London was growing, and by 1891 he had gone to the city.",
   "His wife, Sarah Blackman (Hector's great-great-great-grandmother), was a farm worker's daughter from Calne in Wiltshire who came up to London as a young cook in service. They married in 1897, and in 1901 they were in Battersea, where John [[worked as a labourer for the gardeners|https://www.familysearch.org/ark:/61903/1:1:X9C9-YJ2]]. By the spring of 1911 Sarah had died, still in her thirties, and John was bringing up three children on his own in Clapham: Florence, 12, Reginald, 6, and Elsie, 4. His job is written down as [[“Park Labourer Gardener”|https://www.familysearch.org/ark:/61903/1:1:XW5X-KB7]], at [[Green Park|" + W("Green_Park") + "]] and [[St James's Park|" + W("St_James%27s_Park") + "]], the two royal parks beside Buckingham Palace.",
   "He could hardly have been there in a grander year. On 16 May 1911 King George V unveiled the [[Victoria Memorial|" + W("Victoria_Memorial,_London") + "]] outside the palace gates, and on 22 June he was [[crowned|" + W("Coronation_of_George_V_and_Mary") + "]], and the procession came down the Mall along the edge of John's park.",
   "[[A gardener's year in St James's Park|https://www.gutenberg.org/files/76057/76057-h/76057-h.htm]] began with crocuses and daffodils in the grass. In early summer thousands of young plants, raised under glass in Hyde Park, were bedded out in patterns, and by high summer the beds blazed with scarlet geraniums. The great enemy was fog: every house in London burned coal, and the soot coated the leaves. Until 1905 there were even cows in the park, and visitors could buy a cup of milk fresh from the cow."],
  links=[("The Royal Parks", "https://www.royalparks.org.uk/visit/parks/st-jamess-park"), ("Victorian bedding schemes", W("Bedding_(horticulture)"))],
  places=["stjames", "battersea", "clapham", "calne"], orn="petals", facts=[("1866", "born in Radwinter"), ("22 June 1911", "the coronation passes his park"), ("3", "children raised alone")]),

 dict(id="radwinter", side="ridgewell", year=1881, era="Victorian Essex", kicker="Hector's great-great-great-great-grandparents",
  title="The farm boys of Radwinter", sub="William and Rebecca Ridgewell, Radwinter, Essex", img="radwinter.jpg",
  caption="Ploughing the heavy Essex clay, the Ridgewells' work at Radwinter for generations",
  body=[
   "As far back as the records go, the Ridgewells worked on other people's land at [[Radwinter|" + W("Radwinter") + "]], four miles from Saffron Walden. Their name comes from another Essex village, called [[Ridgewell|" + W("Ridgewell") + "]].",
   "In 1881 John was 15 and his brother James was 10, and [[both were farm labourers|https://www.familysearch.org/ark:/61903/1:1:Q27D-JSBG]]. Boys began with the small jobs: scaring birds off the seed, picking stones, leading the horses. A man with a plough and two horses walked about eleven miles to turn over a single acre, and then did it again the next day. Harvest was the hardest month and the best paid, and afterwards the women and children went gleaning, gathering the fallen ears to make their own flour.",
   "Their father William (Hector's great-great-great-great-grandfather) was a farm labourer all his life. That year he and his wife Rebecca had six of their children at home, and William's old mother, Rebecca Jarvis (a great-great-great-great-great-grandmother), who was 74. Her family's story goes back further than any other in this record.",
   "Rebecca's own father, Thomas Lagden (another great-great-great-great-great-grandfather), was a shepherd for thirty years. At lambing time a shepherd slept out with the flock in a wooden hut on wheels.",
   "In May 1874, when John was eight, a fire swept through Radwinter. [[Twenty-four buildings burned and 95 people lost their homes|https://www.saffronwaldenmuseum.org/2020/03/14/fire-brigade-history-timeline-19th-century/]]. The rector had the middle of the village rebuilt by a fashionable London architect, which is why this small farming village looks so grand today. John would have remembered that day all his life."],
  links=[("Gleaning", W("Gleaning")), ("Shepherd's huts", W("Shepherd%27s_hut")), ("Saffron Walden Museum", W("Saffron_Walden_Museum"))],
  places=["radwinter", "saffronwalden"], orn="plough", facts=[("11 miles", "walked to plough an acre"), ("1874", "the great fire"), ("95", "people made homeless")]),

 dict(id="thaxted", side="ridgewell", year=1566, era="Elizabethan England", kicker="Fifteen generations back",
  title="Thaxted, 1566", sub="The Jarvis family, the oldest names in our tree", img="thaxted.jpg",
  caption="Thaxted in Tudor times, the Guildhall with the church spire behind it, where Jacob Jarvis and Catherine Pory married in 1566: the oldest date in this record",
  body=[
   "The old woman of 74 by William Ridgewell's fire in 1881 was born Rebecca Jarvis (Hector's great-great-great-great-great-grandmother), and through her the family reaches back four hundred and sixty years, to [[Thaxted|" + W("Thaxted") + "]], a small Essex town with a great church and a timber-framed [[Guildhall|" + W("Thaxted_Guildhall") + "]].",
   "On 8 November 1637 Abraham Jarvis married Maria Overall in Thaxted church (Hector's eleven-times-great-grandparents). Charles I was king, and the Civil War was five years away. Abraham's parents, Thomas Jarvis and Maria Heler (twelve times great), had married in the same church in September 1593, when Elizabeth I was on the throne.",
   "And Thomas's parents, Jacob Jarvis and Catherine Pory, married there on 8 September 1566. Shakespeare was two years old. That wedding is the oldest date in this record. Jacob and Catherine are Hector's thirteen-times-great-grandparents, fifteen generations back.",
   "Thaxted had grown rich in the Middle Ages on making knives, and its [[church|" + W("Church_of_St_John_the_Baptist,_Thaxted") + "]] and Guildhall were already old when Jacob and Catherine were married. Both are still there. Stand in the nave and you are standing where they stood.",
   "From Thaxted the Jarvises moved a few miles to the villages of Wimbish and Radwinter, and there, over two hundred years, their story joins the Ridgewells'."],
  links=[("Thaxted Guildhall", W("Thaxted_Guildhall")), ("Elizabethan England", W("Elizabethan_era"))],
  places=["thaxted", "radwinter"], orn="greats", facts=[("1566", "the oldest wedding"), ("460", "years ago"), ("15", "generations to Hector")]),

 dict(id="woolmer", side="ridgewell", year=1911, era="Edwardian London", kicker="Hector's great-great-great-grandparents",
  title="The milkman of Leytonstone", sub="Frederick Woolmer and Sarah Mills, Dorothy's parents", img="milkman.jpg",
  caption="A milkman's round at dawn: Frederick Woolmer's working life in Leytonstone",
  body=[
   "Dorothy's father, Frederick Woolmer (Hector's great-great-great-grandfather), [[was a milkman in|https://www.familysearch.org/ark:/61903/1:1:XWFX-PDK]] [[Leytonstone|" + W("Leytonstone") + "]], on the edge of Epping Forest.",
   "The milk came in from the country by train, [[reaching London at three or four in the morning|https://wellcomecollection.org/stories/milk-trails-round-euston]], and then the milkmen set out. There were no bottles on the doorstep. Frederick pushed a handcart, or led a horse and cart, with a great metal churn on board, and [[measured the milk into each customer's own jug|https://www.1900s.org.uk/1900s-milkman.htm]]. Nobody had a fridge, so he came round again later in the day. [[In 1913 a newspaper said|https://paperspast.natlib.govt.nz/newspapers/HNS19130906.2.89]] London's milkmen did three rounds every weekday and two on Sundays, seven days a week, for less than a pound.",
   "Frederick's wife Sarah (Hector's great-great-great-grandmother) was a widow when he married her in 1902. She brought four children with her, and they had four more. On census night in 1911 there were eleven people in the house: Sarah's older children Ethel, Edmund, Harold and Ernest; the little ones Frederick, Stanley, Dorothy and Rosie; and a niece, Lilley Pooley, a “daily girl” who went out cleaning. Three-year-old Dorothy can't have been short of company.",
   "The years after were hard. Stanley died in 1915, aged about ten. Frederick [[died in the infirmary at Leytonstone|https://www.familysearch.org/en/tree/person/details/GZK3-7VY]] on 15 December 1921, ten days before Christmas, and is buried at [[Chingford Mount|" + W("Chingford_Mount_Cemetery") + "]]."],
  links=[("Epping Forest", W("Epping_Forest")), ("Milk churns", W("Milk_churn"))],
  places=["leytonstone", "chingford"], orn="churn", facts=[("3 a.m.", "the milk train arrives"), ("3", "rounds a day"), ("11", "people in one house")]),

 dict(id="percy-nancie", photos=[('p_percy1.jpg', 'Percy in uniform, 1917'), ('p_percy2.jpg', 'The same sitting, cap on'), ('p_letter1.jpg', 'His letter home from camp at Redhill, March 1917'), ('p_wedding.jpg', 'Percy and Nancie on their wedding day'), ('f_nancie_judy.jpg', 'Nancie with baby Judy, 1937'), ('f_percy_daniel.jpg', 'The last photograph of Percy, and the first of Daniel (now Uncle Adam), a day or two old, 1991')], side="ridgewell", year=1917, era="The Great War", kicker="Hector's great-great-grandparents",
  title="Percy and Nancie", sub="Percy Hunt and Nancie Hudson, Celia's parents", img="kingston.jpg",
  caption="The Thames at Kingston, where Percy and Nancie grew up",
  body=[
   "Percy Hunt (Hector's great-great-grandfather) was born in [[Kingston upon Thames|" + W("Kingston_upon_Thames") + "]] on 6 September 1898, [[the seventh of ten children|https://www.familysearch.org/en/tree/person/details/9JD7-23P]] of a Post Office clerk, Joseph Hunt (Hector's great-great-great-grandfather). As a boy he sang in the choir at [[Hampton Court|" + W("Hampton_Court_Palace") + "]], walking there from his home in Kingston, and he was proud of it all his life. He turned eighteen in the middle of the [[Battle of the Somme|" + W("Battle_of_the_Somme") + "]], and in 1917 he joined up with the [[Queen's Westminster Rifles|" + W("Queen%27s_Westminsters") + "]], [[who fought that year at Arras, near Ypres and at Cambrai|https://wartimememoriesproject.com/greatwar/allied/battalion.php?pid=720]].",
   "The war took the two middle fingers of his hand. When he was discharged, the doctor added a joke to his papers. Soldiers wound [[puttees|" + W("Puttee") + "]], long strips of cloth, round their legs above the boot to protect their ankles (the family calls them “puppies”). Percy, the note said, was excused puttees “until his fingers grow back”.",
   "It left deeper marks too. Percy had [[shell shock|" + W("Shell_shock") + "]], what we now call PTSD, and forty years later a dropped plate could still make him jump and leave him shaken.",
   "After the war he went into the civil service like his father, working for a government ministry, and when the Second World War came, the family went north to [[Harrogate|" + W("Harrogate") + "]].",
   "His great passion was Chinese and Japanese art, and he knew a huge amount about British and European painting, pottery, architecture and antique furniture. He went to pottery classes for many years, and grew bonsai, little miniature trees, in clay pots. On every holiday out came the watercolours. Celia remembered her father dashing off one last painting of the place, hurrying to finish it before the whole family had to run for the train. His paintings even illustrated a book on religion.",
   "Nancie Hudson (Hector's great-great-grandmother) was born on 15 August 1908, a schoolmaster's daughter, also in Kingston. Her mother died in 1916, when Nancie was seven. Percy and Nancie married in Surrey on 19 April 1933 and were together for fifty-eight years. Percy died in November 1991, aged 93, not long after his great-grandson Daniel was born. Nancie died the following October."],
  links=[("Battle of Arras, 1917", W("Battle_of_Arras_(1917)")), ("Battle of Cambrai", W("Battle_of_Cambrai_(1917)"))],
  places=["kingston", "arras", "harrogate"], orn="paint", facts=[("1898", "born in Kingston"), ("“until his fingers grow back”", "the doctor's note"), ("58 years", "married")]),

 dict(id="hunt", photos=[('p_hunts.jpg', 'Grandma and Grandad Hunt: Joseph Hunt and Anne Lake')], side="ridgewell", year=1901, era="Edwardian London", kicker="Hector's great-great-great-grandparents",
  title="The Post Office man", sub="Joseph Hunt and Anne Lake, Celia's grandparents", img="sorting.jpg",
  caption="Sorting the London post in 1912, while Joseph Hunt worked at Post Office headquarters. Look for the shelf marked Kingston Road.",
  body=[
   "Celia's grandfather, Joseph Hunt (Hector's great-great-great-grandfather), was born in Rochford, Essex, in 1856, into a family of tailors. His grandfather Thomas (Hector's great-great-great-great-great-grandfather) was a tailor in the village of [[Writtle|" + W("Writtle") + "]] near Chelmsford, and so was his father, Thomas Robert (a great-great-great-great-grandfather): in the census of 1851 the two of them are listed one under the other at Writtle, father and son, both tailors, in the same house. By the time Joseph was a boy his father was [[a master tailor in Rochford with two men and a boy|https://www.familysearch.org/ark:/61903/1:1:Q27D-CYVK]] working for him.",
   "Joseph went another way. At fourteen he was a clerk, and at twenty-four a telegraph clerk in the civil service, the high technology of the day. In 1885 he married Anne Lake (Hector's great-great-great-grandmother), the mayor's granddaughter from Great Torrington, and by 1901 he was [[in the Secretary's Office|https://www.familysearch.org/ark:/61903/1:1:X9XN-8F2]] at the [[General Post Office|" + W("General_Post_Office") + "]]: head office.",
   "[[He worked in G.P.O. North|https://www.gutenberg.org/files/55685/old/55685-h/55685-h.htm]], the huge new headquarters at [[St Martin's-le-Grand|" + W("St_Martin%27s_Le_Grand") + "]] beside St Paul's. Next door stood the [[Central Telegraph Office|" + W("Central_Telegraph_Office") + "]], [[with hundreds of machines and a web of tubes|https://www.britishtelephones.com/cto/cto04.htm]] that shot telegrams under the streets by air. Post a letter in the morning, and have the answer by teatime: London had twelve deliveries a day.",
   "Joseph and Anne brought up ten children in Kingston: Mary, John, Robert, Nellie, Doris, Montague, Percy, Phyllis, Kenneth and David. The census of 31 March 1901 gives Phyllis's age as “0 days”. She was born the day the family was counted.",
   "In 1939, aged 83, Joseph was living at [[37 Richmond Park Road|https://www.familysearch.org/ark:/61903/1:1:72VZ-YH6Z]], a short walk from the deer. He died on 4 August 1949, aged 92. He was born the year the Crimean War ended and lived to read about the atomic bomb."],
  links=[("The Postal Museum", "https://www.postalmuseum.org/"), ("Postman's Park", W("Postman%27s_Park")), ("Pneumatic tube post", W("Pneumatic_tube"))],
  places=["stmartins", "kingston", "rochford", "writtle", "richmondpark"], orn="tube", facts=[("12", "deliveries a day"), ("10", "children"), ("“0 days”", "Phyllis, 1901 census")]),

 dict(id="lake", side="ridgewell", year=1851, era="Early Victorian Devon", kicker="Hector's great-great-great-great-great-grandfather",
  title="The mayor with a thousand women", sub="Thomas Hancock Lake, glove maker of Great Torrington", img="gloves.jpg",
  caption="Gloves sewn at a cottage window in north Devon: a thousand women did this work for the mayor, Thomas Hancock Lake",
  body=[
   "Celia always remembered that there was a mayor in the family, and that he made gloves. She was right.",
   "Thomas Hancock Lake was Anne Lake's grandfather, Celia's great-great-grandfather and Hector's great-great-great-great-great-grandfather. On census night in 1851 the clerk wrote down his job in eight words: [[“Mayor Glove Manufacturer Employ 8 Men 1000 Women”|https://www.familysearch.org/ark:/61903/1:1:SGJ6-54W]]. He was 48, a widower, living in [[Great Torrington|" + W("Great_Torrington") + "]], a hilltop market town in north Devon, with six children at home.",
   "Torrington was a glove town. The skins were cut in the master's workshop and [[sent out in bundles to women who sewed them at home|https://www.badseysociety.uk/node/65630]]. So picture eight men cutting leather in Well Street, and cottage windows for miles around with a woman at each one, stitching fingers by daylight. Nobody respectable went out without gloves, and Torrington's went to London and abroad.",
   "A mayor then did real work, and did it unpaid. He chaired the council and sat as a magistrate at the Guildhall, judging his neighbours for drunkenness, small thefts and unpaid debts. The year before, Thomas had been the town's Inspector of Weights and Measures, the man who checked that the shopkeepers' scales were honest.",
   "He died in February 1863 and was buried at [[Weare Giffard|" + W("Weare_Giffard") + "]], down the river. His son John (Hector's great-great-great-great-grandfather) carried on the business but died young, when his little daughter Anne was about five. Anne grew up, moved to London, and married Joseph Hunt."],
  links=[("Glove making", W("Glove")), ("Torrington Museum", "https://www.torringtonmuseum.org.uk/")],
  places=["torrington", "wearegiffard"], orn="counter", facts=[("1000", "women sewing gloves"), ("8", "men cutting leather"), ("1851", "mayor of Torrington")]),

 dict(id="hudson", photos=[('p_hudsons1910.jpg', 'Fred and Hattie with Nancie and Bernard, about 1910'), ('p_hudson_wedding_group.jpg', 'A family wedding: Nancie and Bernard sit at the front, Fred and Hattie far left of the middle row')], side="ridgewell", year=1907, era="Edwardian England", kicker="Hector's great-great-great-grandparents",
  title="The schoolmaster and the grocer's daughter", sub="Fred Hudson and Hattie Langrish, Nancie's parents", img="saddler.jpg",
  caption="A village saddler's workshop, like Joseph Hudson's in Bottesford, where Fred grew up",
  body=[
   "Nancie's father, John Frederick Hudson, known as Fred, was a saddler's son from [[Bottesford|" + W("Bottesford") + "]] in Leicestershire. He grew up at what is now 28 Queen Street, known as “Daddy Hudson's”, where his father Joseph (Hector's great-great-great-great-grandfather) made saddles and harnesses in the workshop next door. Every farm, cart and carriage depended on horses, and a village needed its saddler as we need a garage.",
   "Fred and his brother Herbert both became teachers, starting as [[pupil teachers|" + W("Pupil_teacher") + "]] at fourteen, teaching the little ones by day and studying at night. By 1907 Fred was teaching in Kingston, [[where he captained the football club|https://www.bottesfordhistory.org.uk/content/war-service/herbert-wright-hudson-mm]], played in the cricket eleven and ran the Teachers' Choral Society.",
   "That August he married Hattie Langrish (Hector's great-great-great-grandmother), the daughter of George Langrish, a master grocer of Kingston, and Ellen, a schoolteacher (two more great-great-great-great-grandparents). Hattie died on 19 July 1916, aged 33.",
   "In 1921 Fred married again and became headmaster of a school at Willingham in Lincolnshire, and he and his bride [[left for Skegness by motor car|https://www.bottesfordhistory.org.uk/content/war-service/herbert-wright-hudson-mm]].",
   "He retired to Chapel Street in Bottesford, [[where people who were children there still remember him|https://www.bottesfordhistory.org.uk/content/war-service/herbert-wright-hudson-mm]]: the much-loved Sunday school teacher who gave lessons at his house and drove an old Singer car whose engine rang like a bell. [[One of his pupils wrote from Australia in 2013|https://www.bottesfordhistory.org.uk/content/war-service/herbert-wright-hudson-mm]] that Mr Hudson had introduced him to Kipling, and he had never forgotten it. Fred died in Bottesford in 1966."],
  links=[("Belvoir Castle", W("Belvoir_Castle")), ("Singer Motors", W("Singer_Motors"))],
  places=["bottesford", "kingston", "willingham", "skegness"], orn="bell", facts=[("14", "a pupil teacher"), ("1907", "teaching in Kingston"), ("2013", "a letter from Australia")]),

 dict(id="jim-clare", feature=("jim_clare_pair.png", "Pops and Nana at Emma and Charles's wedding: one for the camera, and one for each other"), photos=[('f_christmas.jpg', "Christmas Day 2019 at Hersham, when Clare and Jim hosted all the cousins. Around the table, from the far left corner up to the head and back down: Nick Ridgewell, Maurice and Celia Ridgewell, Penje Hunt, Ella Mulligan (Judith's daughter), Emma (now Instone, Hector's mum), Abby Ridgewell, Harry Ridgewell at the head, Ben Mulligan, Daniel Leech (now Uncle Adam), Julia and Michelle Ridgewell, Judith Leech, and Clare and Jim, Hector's Nana and Pops"), ('f_weybridge.jpg', "A summer afternoon in Weybridge: Clare (Hector's Nana) with her parents, Maurice and Celia, and Hector's great-great-aunt Penje")], side="both", year=1984, era="Where the families meet", kicker="Where the two families meet",
  title="Jim and Clare", sub="Hector's Pops and Nana", img="wires.jpg",
  caption="Telegraph wires over the City of London: the wires that both Jim's and Clare's great-grandfathers worked",
  body=[
   "Jim and Clare are Hector's grandparents: his Pops and his Nana. Their son Daniel, now Adam, was born in 1991, and their daughter Emma in 1993.",
   "Jim spent his whole career at BT, in the years when BT was one of the great carriers of the world's telephone traffic, and he sold its systems across several continents. Clare worked in the buying department at Tesco until Emma was born.",
   "Here is something neither of them could have known. BT grew out of the Post Office, and both their families were in it long before them. Jim's great-grandfather John Stubbs (Hector's great-great-great-grandfather) was a telegraph boy in Stafford at fifteen and a telegraph clerk by thirty-five. Clare's great-grandfather Joseph Hunt (also Hector's great-great-great-grandfather) was a telegraph clerk too, and went on to work at Post Office headquarters in St Martin's-le-Grand. A hundred years before Jim and Clare married, their great-grandfathers were tapping out Morse on the same national wires.",
   "Next door to Joseph's office stood the [[Central Telegraph Office|" + W("Central_Telegraph_Office") + "]], where the country's telegrams were sent and received. [[It was burnt out in the Blitz and pulled down in 1967|https://www.bt.com/bt-plc/assets/documents/about-bt/our-history/bt-archives/information-sheets-and-timelines/central-telegraph-office-and-bt-centre.pdf]], and in 1984 BT built its head office, [[BT Centre|" + W("BT_Centre") + "]], on the very same ground. For nearly forty years Jim's company was run from the spot where the telegraph clerks of Joseph's day had worked the wires."],
  links=[("History of BT", W("BT_Group")), ("The Post Office telegraph", W("Electric_telegraphy_in_the_United_Kingdom"))],
  places=["stmartins", "stafford"], orn="wires", facts=[("1871", "John Stubbs, telegraph boy"), ("1881", "Joseph Hunt, telegraph clerk"), ("1984", "BT Centre on the same ground")]),
]

PLACES = {
 "ventnor": ("Ventnor, Isle of Wight", 50.5935, -1.2064, "leech", "The chest hospital where Peter recovered and Maggie nursed. Now Ventnor Botanic Garden.", "peter-margaret"),
 "sutton": ("Sutton, Surrey", 51.3618, -0.1945, "leech", "Home of the Leeches for three generations.", "sutton"),
 "wallasey": ("Wallasey and New Brighton", 53.4370, -3.0450, "leech", "Where Maggie grew up, looking across at Liverpool.", "wallasey"),
 "birkenhead": ("Birkenhead", 53.3934, -3.0300, "leech", "Harold and Alice married at Christ Church, Claughton, 1920. William Verdin settled here.", "verdin"),
 "portsunlight": ("Port Sunlight", 53.3540, -2.9980, "leech", "The soap works where Alice was a typist.", "wallasey"),
 "northwich": ("Northwich and Witton", 53.2620, -2.5170, "leech", "Salt town on the River Weaver; Theobald the flatman's son baptised here, 1765.", "verdin"),
 "liverpool": ("Liverpool", 53.4048, -2.9916, "leech", "Theobald Verdon married Mary Broome, New Year's Eve 1764.", "verdin"),
 "stafford": ("Stafford", 52.8065, -2.1166, "leech", "John Stubbs, telegraph boy at fifteen. The Ancient High House is on the main street.", "stubbs"),
 "chester": ("Hoole, Chester", 53.1980, -2.8700, "leech", "John Stubbs, railway clerk, 1911.", "stubbs"),
 "crewe": ("Crewe", 53.0990, -2.4410, "leech", "The railway town where Anna Smallwood was born.", "stubbs"),
 "wolverhampton": ("Wolverhampton", 52.5862, -2.1288, "leech", "William Smallwood, railway carriage examiner.", "stubbs"),
 "hassall": ("Hassall and Betchton", 53.1300, -2.3300, "leech", "Carpenters and blacksmiths: the Smallwoods and the Cookes.", "stubbs"),
 "islington": ("Islington", 51.5362, -0.1033, "leech", "George John Leech, house painter, was born here about 1867.", "sutton"),
 "cherington": ("Cherington Park", 51.6720, -2.1290, "leech", "John Cook, butler and then estate bailiff.", "cook"),
 "tetbury": ("Tetbury", 51.6370, -2.1590, "leech", "John Cook married Emma Compton here, 1893.", "cook"),
 "cirencester": ("Cirencester", 51.7190, -1.9680, "leech", "John Cook was born here about 1869.", "cook"),
 "luckington": ("Luckington", 51.5550, -2.2380, "leech", "Thomas Browning married Elizabeth Price, 1713.", "leech-roots"),
 "hawkesbury": ("Hawkesbury", 51.5830, -2.3200, "leech", "William Buckingham married Sarah Exell, 1727.", "leech-roots"),
 "torquay": ("Torquay", 50.4619, -3.5253, "ridgewell", "Outside the San Remo Hotel, Celia met Maurice.", "maurice-celia"),
 "weybridge": ("St George's Hill, Weybridge", 51.3570, -0.4650, "ridgewell", "Maurice's tennis club for over forty years.", "maurice-celia"),
 "clapham": ("Clapham", 51.4620, -0.1380, "ridgewell", "John Ridgewell raised his three children here.", "john-ridgewell"),
 "kingslynn": ("King's Lynn", 52.7540, 0.3960, "ridgewell", "Dorothy kept house at 10 Homeland Road, 1939.", "reginald-dorothy"),
 "marham": ("RAF Marham", 52.6480, 0.5500, "ridgewell", "One of the Norfolk airfields near King's Lynn.", "reginald-dorothy"),
 "stjames": ("St James's Park and Green Park", 51.5025, -0.1348, "ridgewell", "John Ridgewell's flower beds, beside Buckingham Palace.", "john-ridgewell"),
 "battersea": ("Battersea", 51.4740, -0.1550, "ridgewell", "John and Sarah in 1901.", "john-ridgewell"),
 "calne": ("Calne, Wiltshire", 51.4380, -2.0050, "ridgewell", "Sarah Blackman's home before she went to London as a cook.", "john-ridgewell"),
 "radwinter": ("Radwinter", 52.0070, 0.3400, "ridgewell", "Ridgewell farm labourers; the great fire of 1874.", "radwinter"),
 "saffronwalden": ("Saffron Walden", 52.0220, 0.2400, "ridgewell", "The museum keeps a jug from the Radwinter fire.", "radwinter"),
 "thaxted": ("Thaxted", 51.9540, 0.3430, "ridgewell", "Jacob Jarvis married Catherine Pory here, 8 September 1566.", "thaxted"),
 "leytonstone": ("Leytonstone", 51.5680, 0.0090, "ridgewell", "Frederick Woolmer's milk round.", "woolmer"),
 "chingford": ("Chingford Mount", 51.6170, -0.0130, "ridgewell", "Frederick Woolmer is buried here.", "woolmer"),
 "kingston": ("Kingston upon Thames", 51.4123, -0.3007, "ridgewell", "Home of the Hunts and the Hudsons.", "percy-nancie"),
 "richmondpark": ("Richmond Park Road", 51.4180, -0.2880, "ridgewell", "Joseph Hunt, aged 83, in 1939.", "hunt"),
 "arras": ("Arras, France", 50.2910, 2.7770, "ridgewell", "Percy's battalion fought here in 1917.", "percy-nancie"),
 "harrogate": ("Harrogate", 53.9921, -1.5418, "ridgewell", "Where the Hunt family were during the Second World War.", "percy-nancie"),
 "stmartins": ("St Martin's-le-Grand", 51.5155, -0.0975, "both", "G.P.O. headquarters, the Central Telegraph Office, and later BT Centre.", "hunt"),
 "rochford": ("Rochford", 51.5820, 0.7060, "ridgewell", "Joseph Hunt born 1856, son of a master tailor.", "hunt"),
 "writtle": ("Writtle", 51.7290, 0.4280, "ridgewell", "Thomas and Thomas Robert Hunt, tailors, 1851.", "hunt"),
 "torrington": ("Great Torrington", 50.9540, -4.1440, "ridgewell", "Thomas Hancock Lake: mayor, glove maker, employer of a thousand women.", "lake"),
 "wearegiffard": ("Weare Giffard", 50.9660, -4.1740, "ridgewell", "Thomas Hancock Lake's grave, 1863.", "lake"),
 "bottesford": ("Bottesford", 52.9430, -0.8010, "ridgewell", "Daddy Hudson's saddlery, 28 Queen Street; Fred's grave.", "hudson"),
 "willingham": ("Willingham by Stow", 53.3380, -0.6840, "ridgewell", "Fred Hudson, headmaster, 1921.", "hudson"),
 "skegness": ("Skegness", 53.1440, 0.3360, "ridgewell", "Fred and his bride drove off here by motor car.", "hudson"),
}

JOURNEYS = [  # [from, to, side, label]
 ["radwinter", "clapham", "ridgewell", "John Ridgewell leaves the farm for London, 1880s"],
 ["torrington", "kingston", "ridgewell", "Anne Lake moves to London and marries Joseph Hunt, 1885"],
 ["bottesford", "kingston", "ridgewell", "Fred Hudson comes to teach in Kingston, by 1907"],
 ["thaxted", "radwinter", "ridgewell", "The Jarvises move to Wimbish and Radwinter"],
 ["leytonstone", "kingslynn", "ridgewell", "Dorothy follows the RAF to Norfolk"],
 ["wallasey", "ventnor", "leech", "Maggie goes south to nurse, 1950s"],
 ["sutton", "ventnor", "leech", "Peter sent to the island to mend his lungs"],
 ["cherington", "sutton", "leech", "Winifred Cook marries Sydney Leech, 1924"],
 ["stafford", "chester", "leech", "John Stubbs moves to the railway"],
 ["northwich", "birkenhead", "leech", "The Verdins come down the river to Birkenhead"],
 ["torquay", "kingston", "ridgewell", "Celia meets Maurice on holiday"],
]

def linkify(s):
    s = html.escape(s, quote=False)
    return re.sub(r"\[\[(.+?)\|(.+?)\]\]", lambda m: f'<a href="{m.group(2)}" target="_blank" rel="noopener">{m.group(1)}</a>', s)

def gen_label(s):
    # wrap "(Hector's great-...)" brackets in a styled span
    return re.sub(r"\((Hector's [^)]*|a great[^)]*|another great[^)]*|also Hector's[^)]*|two more[^)]*|the milkman is[^)]*|twelve times great)\)", r'<span class="gen">(\1)</span>', s)

def chapter_html(c, i):
    paras = "".join(f"<p>{gen_label(linkify(p))}</p>" for p in c["body"])
    links = "".join(f'<li><a href="{u}" target="_blank" rel="noopener">{html.escape(t)}</a></li>' for t, u in c["links"])
    places = "".join(f'<button class="placechip" data-place="{p}">{html.escape(PLACES[p][0])}</button>' for p in c["places"])
    facts = "".join(f'<div class="fact"><span class="big" data-count="{html.escape(a)}">{html.escape(a)}</span><span class="small">{html.escape(b)}</span></div>' for a, b in c["facts"])
    if c.get("img2"):
        pic = f'<div class="pair"><img src="img/{c["img"]}" alt="" loading="lazy"><img src="img/{c["img2"]}" alt="" loading="lazy"></div>'
    elif c["img"] == "sorting.jpg":
        pic = f'<div class="archive"><img src="img/{c["img"]}" alt="" loading="lazy"><blockquote>“Post a letter in the morning, and have the answer by teatime.”</blockquote></div>'
    else:
        pic = f'<div class="kb"><img src="img/{c["img"]}" alt="" loading="lazy"></div>'
    side = c["side"]
    album = ""
    feat = ""
    if c.get("feature"):
        ff, ft = c["feature"]
        feat = f'<div class="feature"><a href="img/{ff}" target="_blank" rel="noopener"><img src="img/{ff}" alt="{html.escape(ft)}" loading="lazy"></a><span>{html.escape(ft)}</span></div>'
    if c.get("photos"):
        album = '<div class="album">' + "".join(f'<a href="img/{f}" target="_blank" rel="noopener"><img src="img/{f}" alt="{html.escape(t)}" loading="lazy"><span>{html.escape(t)}</span></a>' for f, t in c["photos"]) + '</div>'
    return f'''
<section class="chapter {side}" id="{c["id"]}" data-year="{c["year"]}" data-era="{html.escape(c["era"])}">
  <svg class="flourish" viewBox="0 0 400 60" aria-hidden="true"><path d="M10 30 C 60 -5, 110 65, 160 30 S 240 -5, 200 30 S 160 55, 200 30 C 240 5, 290 65, 340 30 S 380 20, 390 30"/><circle cx="200" cy="30" r="4"/></svg>
  <figure class="plate reveal">{pic}<figcaption>{html.escape(c["caption"])}</figcaption>{album}{feat}</figure>
  <div class="text">
    <div class="kicker reveal">{html.escape(c["kicker"])}</div>
    <h2 class="reveal">{html.escape(c["title"])}</h2>
    <div class="sub reveal">{html.escape(c["sub"])}</div>
    <div class="rule"></div>
    <div class="ornament" data-orn="{c["orn"]}"></div>
    <div class="facts reveal">{facts}</div>
    <div class="body">{paras}</div>
    <div class="extras reveal">
      <div><h4>On the map</h4><div class="chips">{places}</div></div>
      <div><h4>Read more</h4><ul>{links}</ul></div>
    </div>
  </div>
</section>'''

# chapters run from the most recent generation back to the oldest
ORDER = ["peter-margaret", "wallasey", "sutton", "stubbs", "cook", "verdin", "leech-roots",
         "maurice-celia", "reginald-dorothy", "percy-nancie", "john-ridgewell", "woolmer", "hunt", "hudson", "radwinter", "lake", "thaxted",
         "jim-clare"]
CHAPTERS.sort(key=lambda c: ORDER.index(c["id"]))

leech = [c for c in CHAPTERS if c["side"] == "leech"]
ridge = [c for c in CHAPTERS if c["side"] == "ridgewell"]
both = [c for c in CHAPTERS if c["side"] == "both"]

TIMELINE = [
 (1566, "Jacob Jarvis marries Catherine Pory in Thaxted", "thaxted", "ridgewell"),
 (1637, "Abraham Jarvis marries Maria Overall", "thaxted", "ridgewell"),
 (1709, "Richard Mann marries Sarah Bayly, Cotswolds", "leech-roots", "leech"),
 (1764, "Theobald Verdon, flatman, marries in Liverpool", "verdin", "leech"),
 (1851, "Thomas Hancock Lake: mayor, 1,000 glove-makers", "lake", "ridgewell"),
 (1866, "John Ridgewell born in Radwinter", "radwinter", "ridgewell"),
 (1871, "The Verdins live aboard their barge; John Stubbs runs telegrams", "verdin", "leech"),
 (1874, "The great fire of Radwinter", "radwinter", "ridgewell"),
 (1893, "John Cook marries Emma Compton in Tetbury", "cook", "leech"),
 (1897, "George John Leech marries in Sutton", "sutton", "leech"),
 (1901, "Joseph Hunt at Post Office headquarters", "hunt", "ridgewell"),
 (1911, "Coronation summer in John Ridgewell's park", "john-ridgewell", "ridgewell"),
 (1917, "Percy Hunt goes to war", "percy-nancie", "ridgewell"),
 (1927, "Maggie born in Wallasey", "wallasey", "leech"),
 (1931, "Reginald marries Dorothy", "reginald-dorothy", "ridgewell"),
 (1955, "Peter marries his nurse, Maggie", "peter-margaret", "leech"),
 (1970, "NatWest opens its doors", "peter-margaret", "leech"),
 (1984, "BT Centre rises on the old telegraph ground", "jim-clare", "both"),
 (1991, "Daniel, now Adam, is born", "jim-clare", "both"),
 (2025, "Hector is born", "hector", "both"),
]

timeline_html = "".join(f'<a class="tl {s}" href="#{t}"><span class="y">{y}</span><span class="e">{html.escape(e)}</span></a>' for y, e, t, s in TIMELINE)

PLACES_TO_VISIT = [
 ("leech", [("Ventnor Botanic Garden, Isle of Wight", "Built on the site of the hospital where Peter recovered and Maggie nursed.", "https://www.botanic.co.uk/"),
   ("Cherington, Gloucestershire", "The Cotswold village of the Cooks, and the Trouble House inn on the road nearby.", W("Cherington,_Gloucestershire")),
   ("Sutton, Surrey", "The streets off Lind Road where the Leeches lived for three generations.", W("Sutton,_London")),
   ("Ancient High House, Stafford", "A Tudor house on the street John Stubbs ran his telegrams along. Free, Tuesday to Saturday.", W("Ancient_High_House")),
   ("Lion Salt Works and Anderton Boat Lift", "The salt and the River Weaver that the Verdin barges carried.", W("Lion_Salt_Works")),
   ("Mersey Ferry to New Brighton", "Maggie's Wallasey, from the water.", W("Mersey_Ferry"))]),
 ("ridgewell", [("St James's Park and Green Park", "John Ridgewell's flower beds, outside Buckingham Palace.", "https://www.royalparks.org.uk/visit/parks/st-jamess-park"),
   ("Radwinter, Thaxted and Saffron Walden", "The farm village, the Jarvis church of 1566, and the museum's jug from the great fire.", W("Thaxted")),
   ("The Postal Museum and Postman's Park", "Joseph Hunt's world, a short walk from where he worked.", "https://www.postalmuseum.org/"),
   ("Kingston and Richmond Park", "Where the Hunts and the Hudsons grew up, and the deer at the end of Joseph's road.", W("Richmond_Park")),
   ("Great Torrington, Devon", "Castle Hill, and Whites Lane where the glove factory stood.", W("Great_Torrington")),
   ("Bottesford, Leicestershire", "Fred Hudson's village, with St Mary's church and Belvoir Castle on the hill.", W("Bottesford"))]),
]
visit_html = ""
for side, items in PLACES_TO_VISIT:
    title = "The Leech side" if side == "leech" else "The Ridgewell side"
    lis = "".join(f'<li class="reveal"><a href="{u}" target="_blank" rel="noopener">{html.escape(n)}</a><span>{html.escape(d)}</span></li>' for n, d, u in items)
    visit_html += f'<div class="visitcol {side}"><h3>{title}</h3><ul>{lis}</ul></div>'

page = open("template.html").read()
page = page.replace("{{LEECH}}", "".join(chapter_html(c, i) for i, c in enumerate(leech)))
page = page.replace("{{RIDGEWELL}}", "".join(chapter_html(c, i) for i, c in enumerate(ridge)))
page = page.replace("{{BOTH}}", "".join(chapter_html(c, i) for i, c in enumerate(both)))
page = page.replace("{{TIMELINE}}", timeline_html)
page = page.replace("{{VISIT}}", visit_html)
page = page.replace("{{DATA}}", json.dumps({"places": PLACES, "journeys": JOURNEYS}, ensure_ascii=False))
open("index.html", "w").write(page)
print("built", len(page), "bytes")
