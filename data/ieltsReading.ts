// Original IELTS Reading practice tests in the official format: 40 questions,
// 60 minutes, three sections, official question types. Not taken from any
// IELTS or Cambridge material.
import type { ExamGroup, ExamQuestion, ExamTest } from "@/lib/exam";

const q = (id: string, prompt: string, answer: string | string[], explanation: string): ExamQuestion => ({
  id,
  prompt,
  answer,
  explanation,
});

const mcq = (
  id: string,
  prompt: string,
  options: [string, string, string, string],
  answer: "A" | "B" | "C" | "D",
  explanation: string,
): ExamQuestion => ({
  id,
  prompt,
  answer,
  explanation,
  options: options.map((text, index) => ({ id: "ABCD"[index], text })),
});

const tfng = (questions: ExamQuestion[]): ExamGroup => ({
  type: "tfng",
  instructions:
    "Do the following statements agree with the information given in the text? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.",
  questions,
});

const ynng = (questions: ExamQuestion[]): ExamGroup => ({
  type: "ynng",
  instructions:
    "Do the following statements agree with the claims of the writer? Choose YES if the statement agrees with the claims of the writer, NO if the statement contradicts the claims of the writer, or NOT GIVEN if it is impossible to say what the writer thinks about this.",
  questions,
});

const choose = (questions: ExamQuestion[]): ExamGroup => ({
  type: "mcq",
  instructions: "Choose the correct letter, A, B, C or D.",
  questions,
});

const paragraphOptions = (letters: string) => letters.split("").map((id) => ({ id, text: `Paragraph ${id}` }));

// ─── Academic Test 1 ────────────────────────────────────────────────────────

const academic1: ExamTest = {
  durationMinutes: 60,
  scoring: "ielts-academic-reading",
  sections: [
    {
      id: "passage-1",
      title: "Passage 1",
      passage: {
        title: "Bees on the Rooftops",
        paragraphs: [
          { label: "A", text: "Twenty years ago, a beehive on a city rooftop would have been regarded as an eccentric hobby. Today, cities from London to Toronto count their urban hives in the thousands. Restaurants keep colonies to supply their own honey, office buildings advertise rooftop apiaries as evidence of their environmental commitment, and community groups run beginners' courses that are booked out months in advance. The appeal is easy to understand: bees are widely reported to be in trouble, and keeping a hive seems like a direct, practical way to help." },
          { label: "B", text: "The trouble, according to a growing number of ecologists, is that the bees being helped are almost always honeybees. The western honeybee, Apis mellifera, is a domesticated species managed for its honey and its pollination services, much like livestock. It is not endangered. The insects that are declining in many regions are wild pollinators: the hundreds of species of solitary bees, bumblebees and hoverflies that receive far less public attention. Most solitary bees do not live in colonies, produce no honey that people can collect, and many nest in small holes in the ground or in dead plant stems." },
          { label: "C", text: "Honeybees and wild bees feed on the same resource: the nectar and pollen of flowering plants. A single strong honeybee colony may contain 50,000 workers in summer, and its foragers can travel several kilometres. When hives are concentrated in a small area, they may take a large share of the available flowers. A study in Paris recorded that as the number of rooftop hives in the city rose sharply over a decade, the amount of honey produced per hive fell, suggesting that the colonies were competing with one another for food. The researchers also found fewer wild pollinators visiting flowers in areas with the highest density of hives, although they cautioned that this pattern alone did not prove that the honeybees were the cause." },
          { label: "D", text: "Disease is a second concern. Honeybees can carry viruses and parasites that may spread to wild species when insects visit the same flowers. Commercially managed colonies are regularly inspected in many countries, but hobby hives in cities are not always monitored with the same care, and a poorly kept colony can become a source of infection for the wider area." },
          { label: "E", text: "None of this means that urban beekeeping is harmful in every case. Where hives are few and flowers are plentiful, the effect on wild species appears to be small. Several cities have now started to keep registers of hives so that planners can see where colonies are concentrated. Some have gone further: one city in northern Europe has asked new beekeepers in its central district to register before setting up a hive, while encouraging them to consider other locations." },
          { label: "F", text: "For people who want to support pollinators, ecologists suggest that the most useful action is often to increase the food and nesting places available rather than to add more bees. Planting a variety of flowering species that bloom at different times of year provides food from early spring to late autumn. Leaving areas of bare soil and patches of uncut grass gives ground-nesting bees somewhere to live, and so-called bee hotels — bundles of hollow stems or blocks of wood with drilled holes — can provide homes for some solitary species, provided they are cleaned or replaced every few years to prevent disease." },
          { label: "G", text: "Supporters of urban beekeeping point out that hives have educational value. Children who see a working colony up close often become more interested in insects and the natural world in general. Many experienced beekeepers now include a section on wild pollinators in their beginners' courses, and some recommend that new hobbyists spend a season planting flowers before deciding whether to keep bees at all." },
        ],
      },
      groups: [
        tfng([
          q("a1-1", "Urban hives in some cities now number in the thousands.", "TRUE", "Paragraph A: cities 'count their urban hives in the thousands'."),
          q("a1-2", "Honey from restaurant rooftop hives is usually of higher quality than other urban honey.", "NOT GIVEN", "Restaurants keep hives for their own honey, but the text never compares honey quality."),
          q("a1-3", "The western honeybee is an endangered species.", "FALSE", "Paragraph B: the western honeybee 'is not endangered'."),
          q("a1-4", "Solitary bees produce honey that people can collect.", "FALSE", "Paragraph B: most solitary bees 'produce no honey that people can collect'."),
          q("a1-5", "In Paris, the amount of honey each hive produced went down as the number of hives increased.", "TRUE", "Paragraph C: as hive numbers rose, 'the amount of honey produced per hive fell'."),
          q("a1-6", "The Paris researchers were certain that honeybees had caused the drop in wild pollinators.", "FALSE", "Paragraph C: they 'cautioned that this pattern alone did not prove that the honeybees were the cause'."),
          q("a1-7", "Viruses carried by honeybees cause more harm to bumblebees than to solitary bees.", "NOT GIVEN", "Paragraph D says viruses may spread to wild species, but does not compare the harm to different wild species."),
        ]),
        {
          type: "completion",
          instructions: "Complete the notes below. Choose words from the passage for each answer.",
          title: "How to help wild pollinators",
          wordLimit: 2,
          questions: [
            q("a1-8", "Plant flowering species that ______ at different times of year.", ["bloom"], "Paragraph F: 'flowering species that bloom at different times of year'."),
            q("a1-9", "This provides food from early spring to late ______.", ["autumn", "fall"], "Paragraph F: 'from early spring to late autumn'."),
            q("a1-10", "Leave bare soil and patches of uncut ______ for ground-nesting bees.", ["grass"], "Paragraph F: 'patches of uncut grass gives ground-nesting bees somewhere to live'."),
            q("a1-11", "Bee hotels are made from hollow stems or blocks of ______ with drilled holes.", ["wood"], "Paragraph F: 'bundles of hollow stems or blocks of wood with drilled holes'."),
            q("a1-12", "Bee hotels must be cleaned or replaced every few years to prevent ______.", ["disease"], "Paragraph F: 'cleaned or replaced every few years to prevent disease'."),
            q("a1-13", "Some beekeepers suggest new hobbyists spend a season ______ before keeping bees.", ["planting flowers", "planting"], "Paragraph G: 'spend a season planting flowers before deciding whether to keep bees'."),
          ],
        },
      ],
    },
    {
      id: "passage-2",
      title: "Passage 2",
      passage: {
        title: "The Science of the Afternoon Dip",
        paragraphs: [
          { label: "A", text: "Many people know the feeling: an hour or two after lunch, concentration fades, eyelids grow heavy and simple tasks take longer than they should. The common explanation is that a large meal draws blood away from the brain to aid digestion. Sleep researchers say this explanation is, at best, incomplete. The afternoon dip occurs even in people who skip lunch altogether, and studies in which volunteers were kept in constant conditions, without clocks or daylight, found that alertness still fell in the early afternoon." },
          { label: "B", text: "The main cause appears to be the interaction of two biological systems. The first is sleep pressure, a need for sleep that builds steadily from the moment we wake up and is relieved only by sleeping. The second is the circadian rhythm, the body's internal clock, which runs on a cycle of roughly 24 hours. For most of the day, the clock sends a signal that promotes wakefulness and counteracts the growing sleep pressure. In the early afternoon, however, this alerting signal briefly levels off while sleep pressure continues to rise, and the result is a temporary drop in alertness." },
          { label: "C", text: "The size of the dip varies from person to person. It tends to be stronger in people who slept poorly the night before, and it is affected by a person's chronotype — whether they are naturally a 'morning' or an 'evening' type. Morning types usually experience the dip earlier in the afternoon. A large, carbohydrate-rich meal can make the feeling worse, so the popular explanation is not entirely wrong; it simply mistakes a contributing factor for the cause." },
          { label: "D", text: "In some cultures, an afternoon rest has long been part of daily life, and researchers have tried to measure the effects of a short daytime sleep on performance. In one series of experiments, participants who took a nap of about 20 minutes in the early afternoon performed better on tests of attention and reaction time over the following hours than those who stayed awake. Longer naps had a mixed effect: people who slept for an hour or more often felt groggy on waking, a state known as sleep inertia, which could last for half an hour before their performance improved." },
          { label: "E", text: "The reason lies in the stages of sleep. During a short nap, the sleeper usually remains in light sleep and wakes easily. After around 30 minutes, the brain is more likely to enter deep sleep, and being woken from this stage produces the heavy, confused feeling that many people associate with napping. For this reason, sleep scientists often advise keeping naps short. Some recommend drinking a cup of coffee immediately before a short nap: caffeine takes about 20 minutes to have its full effect, so it begins working at around the time the sleeper wakes." },
          { label: "F", text: "Despite the evidence, workplaces have been slow to adapt. A number of technology companies have installed quiet rooms where employees can rest, but in many organisations a worker seen sleeping at their desk is still assumed to be lazy. Researchers argue that this attitude is out of date. Scheduling demanding tasks for the morning and leaving routine work for the early afternoon, they suggest, may be a simpler and more acceptable way for organisations to work with the body's natural rhythms rather than against them." },
        ],
      },
      groups: [
        {
          type: "matching",
          instructions: "The passage has six paragraphs, A–F. Choose the correct heading for each paragraph from the list of headings below.",
          options: [
            { id: "i", text: "The health risks of regular napping" },
            { id: "ii", text: "How the stage of sleep affects the way we wake" },
            { id: "iii", text: "Why a popular explanation does not tell the whole story" },
            { id: "iv", text: "Employers have been slow to act on the research" },
            { id: "v", text: "Two internal processes that combine to cause the effect" },
            { id: "vi", text: "A comparison of sleep habits around the world" },
            { id: "vii", text: "Testing the benefits and drawbacks of daytime sleep" },
            { id: "viii", text: "Reasons why the effect is stronger in some people" },
          ],
          questions: [
            q("a1-14", "Paragraph A", "iii", "Paragraph A says the 'large meal' explanation is 'at best, incomplete'."),
            q("a1-15", "Paragraph B", "v", "Paragraph B explains how sleep pressure and the circadian rhythm interact."),
            q("a1-16", "Paragraph C", "viii", "Paragraph C lists poor sleep, chronotype and large meals as factors that change the size of the dip."),
            q("a1-17", "Paragraph D", "vii", "Paragraph D describes experiments showing benefits of 20-minute naps and drawbacks of longer ones."),
            q("a1-18", "Paragraph E", "ii", "Paragraph E explains that waking from deep sleep causes grogginess."),
            q("a1-19", "Paragraph F", "iv", "Paragraph F: 'workplaces have been slow to adapt'."),
          ],
        },
        choose([
          mcq("a1-20", "What did experiments carried out in constant conditions show?", ["Alertness only fell after volunteers had eaten.", "Alertness fell in the early afternoon even without clocks or daylight.", "Volunteers ate less when they had no clocks.", "The afternoon dip disappeared without daylight."], "B", "Paragraph A: in constant conditions 'alertness still fell in the early afternoon'."),
          mcq("a1-21", "According to paragraph B, what happens in the early afternoon?", ["Sleep pressure is suddenly relieved.", "The body clock stops working.", "The alerting signal levels off while sleep pressure keeps rising.", "The body clock resets to a new cycle."], "C", "Paragraph B: 'this alerting signal briefly levels off while sleep pressure continues to rise'."),
          mcq("a1-22", "What does the writer say about the 'large meal' explanation?", ["It has been completely disproved.", "It identifies something that can add to the effect.", "It applies only to evening types.", "It explains why morning types feel the dip earlier."], "B", "Paragraph C: a large meal 'can make the feeling worse' — it is 'a contributing factor'."),
          mcq("a1-23", "Why do some scientists recommend coffee before a short nap?", ["It helps people fall asleep faster.", "It prevents deep sleep completely.", "Its effect starts at around the time the person wakes.", "It reduces sleep pressure for the rest of the day."], "C", "Paragraph E: caffeine 'begins working at around the time the sleeper wakes'."),
        ]),
        {
          type: "completion",
          instructions: "Complete the summary below. Choose words from the passage for each answer.",
          title: "The effect of nap length",
          wordLimit: 1,
          questions: [
            q("a1-24", "Naps of about 20 minutes improved attention and ______ time.", ["reaction"], "Paragraph D: 'tests of attention and reaction time'."),
            q("a1-25", "People who slept for an hour or more often experienced sleep ______ after waking.", ["inertia"], "Paragraph D: 'a state known as sleep inertia'."),
            q("a1-26", "After about 30 minutes, the brain tends to move into ______ sleep.", ["deep"], "Paragraph E: 'After around 30 minutes, the brain is more likely to enter deep sleep'."),
          ],
        },
      ],
    },
    {
      id: "passage-3",
      title: "Passage 3",
      passage: {
        title: "The Case for Repair",
        paragraphs: [
          { text: "For most of human history, repairing broken objects was simply what people did. Clothes were patched, furniture was re-glued and radios were taken to the local repair shop. In many wealthy countries, that habit has largely disappeared. When a washing machine or a phone develops a fault, the owner is often told that a repair would cost almost as much as a replacement, and the broken item goes to landfill or, at best, to recycling. I believe this is one of the most wasteful features of modern economies, and that it is time governments treated the right to repair as seriously as they treat other consumer rights." },
          { text: "The economics behind the throwaway habit are not difficult to understand. Mass production has made many goods extremely cheap, while labour — which is what repair mainly consists of — has become more expensive. Manufacturers have also, in some cases, designed products in ways that make them hard to fix. Batteries are glued rather than screwed into place, spare parts are available only to approved technicians, and repair manuals are kept confidential. Dr Helena Ostrowski, an industrial designer who has studied hundreds of household products, argues that this is rarely the result of a deliberate plan to shorten product life. 'Most of the time,' she says, 'designers are under pressure to make devices thinner and lighter, and ease of repair is simply not on the list of priorities.'" },
          { text: "Whatever the reason, the environmental cost is considerable. Producing a new smartphone requires mining and processing metals, manufacturing components and transporting them around the world, and most of the carbon emissions associated with a phone are generated before it is ever switched on. The environmental economist Rafael Duarte has calculated that extending the life of common electronic devices by just one year would, across the European Union, save carbon emissions equivalent to taking around two million cars off the road. In his view, 'the greenest product is usually the one you already own.'" },
          { text: "Recent legislation suggests that attitudes are changing. The European Union has introduced rules requiring manufacturers of some appliances to make spare parts available for a number of years after a model is sold, and several US states have passed laws giving independent repairers access to tools and information. Critics within the industry have warned that opening up repair could create safety risks, particularly for products with powerful batteries. Michael Hargreaves, who represents a group of electronics manufacturers, argues that 'untrained repairers can cause fires and injuries, and manufacturers will be blamed.' I do not dismiss this concern, but I find it unconvincing as a reason to restrict repair altogether; the same argument could be made about cars, which have been repaired by independent garages for a century." },
          { text: "Laws alone, however, will not bring repair back. Many people have simply lost the skills and the confidence to fix things. Here, community repair cafés offer a promising model. At these events, volunteers with technical skills help visitors repair their own broken items, free of charge. Sofia Lindqvist, who helped set up one of the first repair cafés in Scandinavia, says the social side is as important as the technical one. 'People arrive expecting us to fix their toaster for them,' she says. 'They leave having learned how to do it themselves, and having met their neighbours.' According to Lindqvist, around two-thirds of the items brought to her café are successfully repaired." },
          { text: "The final obstacle is cultural. Advertising encourages us to see the newest model as a sign of success, and a repaired item can seem second-rate. The sociologist Tomás Ferreira, who has interviewed hundreds of consumers about their buying habits, believes this may be changing among younger people, for whom visible repairs — a patched jacket, a phone with a replacement screen — are increasingly a source of pride rather than embarrassment. If he is right, the return of repair may depend less on what governments do than on what the next generation chooses to value." },
        ],
      },
      groups: [
        ynng([
          q("a1-27", "Governments should give the right to repair the same importance as other consumer rights.", "YES", "Paragraph 1: 'it is time governments treated the right to repair as seriously as they treat other consumer rights'."),
          q("a1-28", "The main reason repair is expensive is the high cost of spare parts.", "NO", "Paragraph 2 says labour, 'which is what repair mainly consists of', has become more expensive — not spare parts."),
          q("a1-29", "The safety concerns raised by manufacturers are a good reason to limit repair.", "NO", "Paragraph 4: the writer finds the concern 'unconvincing as a reason to restrict repair altogether'."),
          q("a1-30", "Repair cafés are more effective in Scandinavia than in other regions.", "NOT GIVEN", "The writer mentions a café in Scandinavia but never compares regions."),
          q("a1-31", "Cars provide a useful comparison when judging the manufacturers' safety argument.", "YES", "Paragraph 4: 'the same argument could be made about cars, which have been repaired by independent garages for a century'."),
        ]),
        {
          type: "matching",
          instructions: "Match each statement with the correct person, A–E. You may use any letter more than once.",
          options: [
            { id: "A", text: "Helena Ostrowski" },
            { id: "B", text: "Rafael Duarte" },
            { id: "C", text: "Michael Hargreaves" },
            { id: "D", text: "Sofia Lindqvist" },
            { id: "E", text: "Tomás Ferreira" },
          ],
          questions: [
            q("a1-32", "Keeping existing products for longer is usually better for the environment than buying new ones.", "B", "Duarte: 'the greenest product is usually the one you already own'."),
            q("a1-33", "Products that are hard to repair are usually a side effect of other design goals.", "A", "Ostrowski: designers aim for thinner, lighter devices and 'ease of repair is simply not on the list of priorities'."),
            q("a1-34", "Young people may be starting to see repaired items positively.", "E", "Ferreira: for younger people visible repairs are 'a source of pride rather than embarrassment'."),
            q("a1-35", "Allowing anyone to repair devices could put people in danger.", "C", "Hargreaves: 'untrained repairers can cause fires and injuries'."),
            q("a1-36", "Learning to repair something can also strengthen connections between people.", "D", "Lindqvist: visitors leave 'having met their neighbours' — the social side matters."),
          ],
        },
        {
          type: "completion",
          instructions: "Complete the sentences below. Choose words from the passage for each answer.",
          wordLimit: 2,
          questions: [
            q("a1-37", "In some products, batteries are ______ instead of being screwed into place.", ["glued"], "Paragraph 2: 'Batteries are glued rather than screwed into place'."),
            q("a1-38", "Most of a smartphone's carbon emissions are produced before it is first ______.", ["switched on"], "Paragraph 3: emissions 'are generated before it is ever switched on'."),
            q("a1-39", "EU rules require some appliance makers to supply ______ for several years after a model is sold.", ["spare parts"], "Paragraph 4: 'make spare parts available for a number of years after a model is sold'."),
            q("a1-40", "About ______ of the items taken to Lindqvist's repair café are fixed.", ["two-thirds", "two thirds", "2/3"], "Paragraph 5: 'around two-thirds of the items ... are successfully repaired'."),
          ],
        },
      ],
    },
  ],
};

// ─── Academic Test 2 ────────────────────────────────────────────────────────

const academic2: ExamTest = {
  durationMinutes: 60,
  scoring: "ielts-academic-reading",
  sections: [
    {
      id: "passage-1",
      title: "Passage 1",
      passage: {
        title: "Ice Roads of the North",
        paragraphs: [
          { label: "A", text: "Each winter, in the far north of Canada, a network of roads appears that exists for only a few weeks. These are ice roads: routes built across frozen lakes, rivers and swamps that connect remote communities and mines to the rest of the country. The longest, the Tibbitt to Contwoyto Winter Road in the Northwest Territories, stretches for around 400 kilometres, and more than 85 per cent of it runs across frozen lakes." },
          { label: "B", text: "Building an ice road is a carefully managed process. Once the surface of a lake has frozen naturally, crews use radar equipment to measure the thickness of the ice. Light vehicles fitted with wide, low-pressure tyres then clear the snow, because snow acts as an insulating blanket and slows the freezing of the water beneath. Water is pumped from holes in the ice and spread across the surface, where it freezes in thin layers, gradually building the ice up to the thickness required. For the heaviest lorries, the ice may need to be more than a metre thick." },
          { label: "C", text: "Driving on an ice road follows strict rules. Speed limits are low — often around 25 kilometres per hour for loaded trucks — because a heavy vehicle moving across ice creates a wave in the water below. If the truck travels too fast, this wave can strike the shore and bounce back, cracking the ice from underneath. Drivers must also keep a minimum distance between vehicles so that the weight is spread out, and are forbidden from stopping on the ice except in an emergency." },
          { label: "D", text: "For the communities served by these roads, the short season is essential. Fuel, building materials and heavy equipment are far cheaper to transport by lorry than by air, and many isolated towns receive almost all of their annual supply of fuel during the few weeks when the roads are open. In a good year, the Tibbitt to Contwoyto road carries several thousand truckloads." },
          { label: "E", text: "In recent decades, however, the season has become shorter and less predictable. Warmer winters mean that lakes freeze later and thaw earlier, and in 2006 the road was open for only about six weeks, causing serious supply problems for the mines that depend on it. Some governments have responded by building permanent all-weather roads on land, but these are expensive, costing several million dollars per kilometre in difficult terrain, and they can disturb wildlife and the natural drainage of the land." },
          { label: "F", text: "Engineers are also experimenting with ways to make the existing system more reliable. Satellite data are being used to monitor ice conditions over large areas, and some operators have begun building roads at night, when temperatures are lowest. Whatever the future holds, the ice roads remain a striking example of how people have adapted to one of the most demanding environments on Earth." },
        ],
      },
      groups: [
        tfng([
          q("a2-1", "More than 85 per cent of the Tibbitt to Contwoyto road crosses frozen lakes.", "TRUE", "Paragraph A: 'more than 85 per cent of it runs across frozen lakes'."),
          q("a2-2", "Snow on the surface helps the ice to become thicker more quickly.", "FALSE", "Paragraph B: snow 'acts as an insulating blanket and slows the freezing'."),
          q("a2-3", "Radar is used to check how thick the ice is.", "TRUE", "Paragraph B: crews 'use radar equipment to measure the thickness of the ice'."),
          q("a2-4", "Ice roads are usually built by government employees rather than private companies.", "NOT GIVEN", "The passage mentions 'crews' and 'operators' but never says who employs them."),
          q("a2-5", "Drivers may stop on the ice whenever they need a rest.", "FALSE", "Paragraph C: drivers 'are forbidden from stopping on the ice except in an emergency'."),
          q("a2-6", "The mines served by the road were forced to close in 2006.", "NOT GIVEN", "Paragraph E mentions 'serious supply problems' for the mines, but not that they closed."),
        ]),
        {
          type: "completion",
          instructions: "Complete the notes below. Choose words and/or a number from the passage for each answer.",
          title: "Ice roads: key facts",
          wordLimit: 2,
          questions: [
            q("a2-7", "Snow is cleared by light vehicles with wide, low-pressure ______.", ["tyres", "tires"], "Paragraph B: 'Light vehicles fitted with wide, low-pressure tyres'."),
            q("a2-8", "Water pumped onto the surface freezes in thin ______.", ["layers"], "Paragraph B: 'it freezes in thin layers'."),
            q("a2-9", "Speed limit for loaded trucks: about ______ km/h.", ["25", "twenty-five", "twenty five"], "Paragraph C: 'often around 25 kilometres per hour for loaded trucks'."),
            q("a2-10", "Driving too fast creates a ______ that can crack the ice from underneath.", ["wave"], "Paragraph C: a heavy vehicle 'creates a wave in the water below'."),
            q("a2-11", "Moving fuel by lorry is far cheaper than moving it by ______.", ["air"], "Paragraph D: 'far cheaper to transport by lorry than by air'."),
            q("a2-12", "Permanent roads can cost several million dollars per ______.", ["kilometre", "kilometer", "km"], "Paragraph E: 'several million dollars per kilometre'."),
            q("a2-13", "Some operators now build roads at ______, when it is coldest.", ["night"], "Paragraph F: 'building roads at night, when temperatures are lowest'."),
          ],
        },
      ],
    },
    {
      id: "passage-2",
      title: "Passage 2",
      passage: {
        title: "How the Brain Finds Its Way",
        paragraphs: [
          { label: "A", text: "In the 1970s, researchers recording the activity of individual brain cells in rats made a surprising discovery. Certain cells in a region called the hippocampus became active only when the animal was in a particular location in its enclosure. One cell might fire when the rat was in a corner, another when it was near the centre. The researchers called them place cells, and proposed that together they formed a kind of internal map." },
          { label: "B", text: "More than thirty years later, a second type of cell was identified in a neighbouring area of the brain, the entorhinal cortex. These grid cells fire at many locations, arranged in a regular pattern of triangles that covers the whole space the animal explores. If place cells mark specific locations, grid cells seem to provide a coordinate system, allowing the brain to keep track of distance and direction. The discoveries of place and grid cells were recognised with a Nobel Prize in 2014." },
          { label: "C", text: "Evidence that the hippocampus matters in humans as well came from an unusual group: London taxi drivers. To obtain a licence, drivers must learn the layout of around 25,000 streets, a process that typically takes three to four years of study. Brain scans showed that qualified drivers had a larger posterior hippocampus than people in a comparison group. When trainees were followed over time, those who passed the test showed growth in this area, while those who failed or gave up did not, suggesting that the change was caused by the training rather than being present beforehand." },
          { label: "D", text: "These findings have raised questions about satellite navigation. When people follow turn-by-turn directions, they no longer need to build a mental map of their surroundings. In one experiment, volunteers navigated a virtual version of a city either by choosing their own route or by following instructions. Activity in the hippocampus increased when volunteers chose their own way at junctions, but showed no such increase when they simply followed directions." },
          { label: "E", text: "It would be wrong, however, to conclude that using a navigation app damages the brain. The studies so far show differences in brain activity during navigation, not long-term harm, and many researchers point out that people have always relied on aids such as maps and signposts. What the research does suggest is that skills which are not practised may weaken. A person who always follows directions may find it harder to find their way when the technology fails." },
          { label: "F", text: "Some researchers are interested in navigation for another reason. The entorhinal cortex is one of the first regions of the brain to be affected by Alzheimer's disease, and difficulty finding the way in familiar places can be an early sign of the condition. A team in the UK developed a mobile game in which players steer a boat through a series of virtual waterways. Data from millions of players around the world have been used to establish typical navigation ability at different ages, which may one day help doctors identify people at risk earlier." },
          { label: "G", text: "For people who want to keep their navigation skills sharp, the advice is simple. Before setting off, look at a map and try to form a picture of the route; while travelling, notice landmarks and the direction you are facing; and from time to time, switch the app off and try to find the way on your own." },
        ],
      },
      groups: [
        {
          type: "matching",
          instructions: "The passage has seven paragraphs, A–G. Which paragraph contains the following information? You may use any letter more than once.",
          options: paragraphOptions("ABCDEFG"),
          questions: [
            q("a2-14", "a description of how a scientific finding was officially honoured", "B", "Paragraph B: the discoveries 'were recognised with a Nobel Prize in 2014'."),
            q("a2-15", "a reference to research that followed people over a period of time", "C", "Paragraph C: 'When trainees were followed over time...'."),
            q("a2-16", "a warning against drawing too strong a conclusion from the evidence", "E", "Paragraph E: 'It would be wrong, however, to conclude that using a navigation app damages the brain'."),
            q("a2-17", "practical suggestions for keeping an ability strong", "G", "Paragraph G gives advice for keeping navigation skills sharp."),
            q("a2-18", "an example of a game being used to collect information", "F", "Paragraph F: data from millions of players of a mobile game."),
          ],
        },
        choose([
          mcq("a2-19", "What were place cells found to do?", ["Fire continuously while the animal was awake", "Become active when the animal was in a particular location", "Measure how fast the animal was moving", "Respond to sounds in the enclosure"], "B", "Paragraph A: they became active 'only when the animal was in a particular location'."),
          mcq("a2-20", "According to paragraph B, grid cells help the brain to", ["recognise familiar faces.", "store long-term memories.", "keep track of distance and direction.", "identify the edges of an enclosure."], "C", "Paragraph B: grid cells allow 'the brain to keep track of distance and direction'."),
          mcq("a2-21", "What did the taxi driver research suggest?", ["People with a large hippocampus are more likely to become drivers.", "Learning the streets led to growth in the hippocampus.", "Drivers who failed had a smaller hippocampus from the start.", "The hippocampus shrinks after drivers retire."], "B", "Paragraph C: the change 'was caused by the training rather than being present beforehand'."),
          mcq("a2-22", "In the virtual city experiment, activity in the hippocampus", ["was the same in both groups.", "increased when volunteers chose their own route.", "fell sharply when instructions were followed.", "increased only at the end of the route."], "B", "Paragraph D: activity 'increased when volunteers chose their own way at junctions'."),
        ]),
        {
          type: "completion",
          instructions: "Complete the sentences below. Choose words and/or a number from the passage for each answer.",
          wordLimit: 2,
          questions: [
            q("a2-23", "London taxi drivers must learn the layout of about ______ streets.", ["25,000", "25000", "25 000"], "Paragraph C: 'around 25,000 streets'."),
            q("a2-24", "Grid cells are found in the ______.", ["entorhinal cortex"], "Paragraph B: 'a neighbouring area of the brain, the entorhinal cortex'."),
            q("a2-25", "Difficulty finding the way in ______ places may be an early sign of Alzheimer's disease.", ["familiar"], "Paragraph F: 'difficulty finding the way in familiar places'."),
            q("a2-26", "In the mobile game, players steer a ______ through virtual waterways.", ["boat"], "Paragraph F: 'players steer a boat through a series of virtual waterways'."),
          ],
        },
      ],
    },
    {
      id: "passage-3",
      title: "Passage 3",
      passage: {
        title: "Is a Four-Day Week the Future of Work?",
        paragraphs: [
          { text: "The idea that people should work fewer hours is not new. In 1930, the economist John Maynard Keynes predicted that, thanks to rising productivity, his grandchildren's generation would work around fifteen hours a week. That prediction has not come true: although productivity in most wealthy countries has risen many times over since then, the standard working week has changed remarkably little since the middle of the twentieth century. Recently, however, a series of trials has brought the question back into public debate." },
          { text: "The best known of these took place in the United Kingdom in 2022, when around 60 companies, employing nearly 3,000 people, agreed to reduce working hours by about 20 per cent for six months without cutting pay. The participating organisations ranged from small marketing agencies to a fish and chip shop. At the end of the trial, the large majority of companies chose to continue with a shorter week, and many described the change as permanent. Employees reported lower levels of stress and burnout, and the number of staff leaving the participating companies fell compared with the same period in the previous year." },
          { text: "Supporters argue that results like these show that much of the traditional working week is not productive. Meetings expand to fill the time available, and tired employees make mistakes that take further time to correct. When the week is shortened, they say, organisations are forced to identify and remove low-value activities. Several participating firms reported shortening meetings or abolishing some altogether." },
          { text: "I find much of this persuasive, but I think the evidence needs to be treated with some caution. The companies that took part volunteered to do so, and it seems reasonable to assume that they were organisations whose managers already believed the idea could work. Such firms may not be representative of the economy as a whole. Moreover, six months is a relatively short period; it is possible that some of the improvement in wellbeing came from the novelty of the change and might fade over time." },
          { text: "There is also the question of which jobs a four-day week can work for. In an office, it may be possible to complete the same work in less time. In a hospital, a school or a care home, however, the work cannot simply be compressed: patients still need care on the fifth day, and covering that time would mean hiring more staff. For these sectors, a shorter week could mean higher costs, and it is not clear who would pay for them. In my view, any national policy must take this difference into account, rather than assuming that a model which suits office workers can be applied everywhere." },
          { text: "None of this is an argument for doing nothing. Long working hours are associated with a range of health problems, and the trials suggest that many organisations could reduce hours without losing output. What is needed now is research over longer periods and across a wider range of sectors, including those where productivity is harder to measure. A four-day week may well become normal in some industries; whether it can become normal everywhere is a question that the evidence cannot yet answer." },
        ],
      },
      groups: [
        choose([
          mcq("a2-27", "What point does the writer make about Keynes's prediction?", ["It was based on incorrect data.", "Productivity rose, but working hours did not fall as expected.", "It came true in some wealthy countries.", "It referred only to office work."], "B", "Paragraph 1: productivity 'has risen many times over' but the working week 'has changed remarkably little'."),
          mcq("a2-28", "Which of the following is reported about the UK trial?", ["Pay was reduced by 20 per cent.", "Only large companies took part.", "Most companies decided to keep the shorter week.", "It lasted for a full year."], "C", "Paragraph 2: 'the large majority of companies chose to continue with a shorter week'."),
          mcq("a2-29", "According to supporters, what happens when the working week is shortened?", ["Employees work longer days.", "Less useful activities are removed.", "Meetings become more frequent.", "Managers take on more work."], "B", "Paragraph 3: organisations 'are forced to identify and remove low-value activities'."),
          mcq("a2-30", "Why does the writer think the trial results should be treated with caution?", ["The firms involved may have been unusually positive about the idea.", "The data were collected by the companies themselves.", "Employees were paid extra during the trial.", "The trial was badly organised."], "A", "Paragraph 4: the firms volunteered and their managers 'already believed the idea could work'."),
        ]),
        {
          type: "matching",
          instructions: "Complete each sentence with the correct ending, A–G.",
          options: [
            { id: "A", text: "fell compared with the previous year." },
            { id: "B", text: "may require more staff to be employed." },
            { id: "C", text: "reported feeling less stressed." },
            { id: "D", text: "were mostly large manufacturing firms." },
            { id: "E", text: "make errors that create more work." },
            { id: "F", text: "would prefer to work longer days." },
            { id: "G", text: "should include sectors where output is hard to measure." },
          ],
          questions: [
            q("a2-31", "Employees in the UK trial", "C", "Paragraph 2: 'Employees reported lower levels of stress and burnout'."),
            q("a2-32", "The number of staff leaving the participating companies", "A", "Paragraph 2: it 'fell compared with the same period in the previous year'."),
            q("a2-33", "Tired employees, according to supporters,", "E", "Paragraph 3: 'tired employees make mistakes that take further time to correct'."),
            q("a2-34", "In hospitals and care homes, a shorter week", "B", "Paragraph 5: covering the fifth day 'would mean hiring more staff'."),
            q("a2-35", "Future research, in the writer's view,", "G", "Paragraph 6: research is needed 'including those where productivity is harder to measure'."),
          ],
        },
        ynng([
          q("a2-36", "Some of the arguments in favour of a four-day week are convincing.", "YES", "Paragraph 4: 'I find much of this persuasive'."),
          q("a2-37", "The improvements in wellbeing seen in the trial will certainly last.", "NO", "Paragraph 4: the improvement 'might fade over time'."),
          q("a2-38", "A national policy should treat all types of work in the same way.", "NO", "Paragraph 5: policy 'must take this difference into account'."),
          q("a2-39", "Public sector workers are more interested in a four-day week than private sector workers.", "NOT GIVEN", "The writer does not compare the interest of different groups of workers."),
          q("a2-40", "Long working hours can be harmful to health.", "YES", "Paragraph 6: 'Long working hours are associated with a range of health problems'."),
        ]),
      ],
    },
  ],
};

// ─── General Training Test 1 ────────────────────────────────────────────────

const general1: ExamTest = {
  durationMinutes: 60,
  scoring: "ielts-general-reading",
  sections: [
    {
      id: "section-1a",
      title: "Section 1",
      passage: {
        title: "Westfield Community Centre: Evening Classes",
        paragraphs: [
          { label: "A", text: "Beginners' Photography. Tuesdays, 7–9 pm, 8 weeks, £60. Learn to take better pictures with any camera — phone cameras are fine. The course includes one Saturday morning session outdoors in Westfield Park." },
          { label: "B", text: "Conversational Spanish. Mondays, 6.30–8 pm, 10 weeks, £75. For people who already have some basic Spanish; not suitable for complete beginners. The course book is included in the price." },
          { label: "C", text: "Home Repairs for Everyone. Wednesdays, 7–9 pm, 6 weeks, £90. Covers basic plumbing, painting and fixing furniture. All tools are provided. Maximum of 8 participants." },
          { label: "D", text: "Healthy Cooking on a Budget. Thursdays, 6–8 pm, 6 weeks, £80 including ingredients. Take home what you cook each week. Please tell us about any food allergies when you book." },
          { label: "E", text: "Creative Writing. Mondays, 7–8.30 pm, 10 weeks, £65. Suitable for all levels. Students who complete the course may submit a story to the centre's annual magazine." },
          { text: "People aged over 65 and full-time students receive a 20% discount on all classes." },
        ],
      },
      groups: [
        {
          type: "matching",
          instructions: "Look at the five classes, A–E. For which class are the following statements true? You may use any letter more than once.",
          options: [
            { id: "A", text: "Beginners' Photography" },
            { id: "B", text: "Conversational Spanish" },
            { id: "C", text: "Home Repairs for Everyone" },
            { id: "D", text: "Healthy Cooking on a Budget" },
            { id: "E", text: "Creative Writing" },
          ],
          questions: [
            q("g1-1", "The price includes a book.", "B", "Class B: 'The course book is included in the price.'"),
            q("g1-2", "Only a limited number of people can join.", "C", "Class C: 'Maximum of 8 participants.'"),
            q("g1-3", "Participants may have their work published.", "E", "Class E: students may submit a story to the centre's annual magazine."),
            q("g1-4", "There is an activity at the weekend.", "A", "Class A: 'one Saturday morning session outdoors'."),
            q("g1-5", "Participants need to have studied the subject before.", "B", "Class B is 'not suitable for complete beginners'."),
            q("g1-6", "Participants should give health information when booking.", "D", "Class D: 'tell us about any food allergies when you book'."),
            q("g1-7", "This is the most expensive class.", "C", "Class C costs £90, the highest price."),
          ],
        },
      ],
    },
    {
      id: "section-1b",
      title: "Section 1 (cont.)",
      passage: {
        title: "Notice: Riverside Swimming Pool Closure",
        paragraphs: [
          { text: "From 1 March, Riverside Swimming Pool will be closed for six weeks while the changing rooms are renovated. During this period, members can use the pool at Northgate Leisure Centre at no extra cost by showing their Riverside membership card." },
          { text: "Northgate is open from 6 am to 10 pm on weekdays, and from 8 am to 6 pm at weekends. Please note that Northgate's car park is small, and members are advised to travel by bus where possible; the number 14 bus stops directly outside." },
          { text: "Swimming lessons for children will continue at Northgate at the usual times. However, the Saturday morning adult lessons will not run during the closure, and those who have paid for them will receive a full refund automatically. Membership fees for March and April will be reduced by 25 per cent to reflect the inconvenience." },
          { text: "When Riverside reopens, the new changing rooms will include private cubicles and lockers that can be opened with a membership card instead of a coin." },
        ],
      },
      groups: [
        tfng([
          q("g1-8", "Riverside pool will be closed for six weeks.", "TRUE", "'Riverside Swimming Pool will be closed for six weeks'."),
          q("g1-9", "Riverside members will have to pay to swim at Northgate.", "FALSE", "Members can use Northgate 'at no extra cost'."),
          q("g1-10", "Northgate opens later at weekends than on weekdays.", "TRUE", "Weekdays from 6 am; weekends from 8 am."),
          q("g1-11", "The number 14 bus runs every ten minutes.", "NOT GIVEN", "The notice says the bus stops outside, but gives no frequency."),
          q("g1-12", "Children's lessons at Northgate will be taught by Riverside instructors.", "NOT GIVEN", "The notice says children's lessons continue at the usual times, but says nothing about who teaches them."),
          q("g1-13", "Adults who paid for Saturday lessons must apply for a refund.", "FALSE", "They 'will receive a full refund automatically'."),
          q("g1-14", "The new lockers will be opened using a membership card.", "TRUE", "'lockers that can be opened with a membership card instead of a coin'."),
        ]),
      ],
    },
    {
      id: "section-2a",
      title: "Section 2",
      passage: {
        title: "Staff Handbook: Booking Annual Leave",
        paragraphs: [
          { text: "Full-time employees are entitled to 25 days of paid annual leave per year, in addition to public holidays. Part-time staff receive the same entitlement, calculated in proportion to the hours they work. The leave year runs from 1 April to 31 March." },
          { text: "To book leave, submit a request through the staff portal at least two weeks before the first day you wish to take off. Requests for more than ten consecutive working days must be approved by your department manager as well as your line manager. Requests are generally approved in the order they are received, so it is advisable to book holidays during busy periods, such as school holidays, as early as possible." },
          { text: "Up to five days of unused leave may be carried over into the next leave year, but these must be used by the end of June. Any other unused leave will be lost. In exceptional circumstances, such as a long period of sick leave, HR may agree to a longer carry-over period." },
          { text: "If you are ill while on annual leave, you may be able to have those days returned to your leave balance. To do this, you must inform your line manager on the first day of illness and provide a doctor's note on your return." },
        ],
      },
      groups: [
        {
          type: "completion",
          instructions: "Complete the notes below. Choose words and/or a number from the text for each answer.",
          title: "Annual leave: summary for new staff",
          wordLimit: 2,
          questions: [
            q("g1-15", "Full-time staff receive ______ days of paid leave per year.", ["25", "twenty-five", "twenty five"], "'entitled to 25 days of paid annual leave per year'."),
            q("g1-16", "Part-time staff's leave depends on the ______ they work.", ["hours"], "'calculated in proportion to the hours they work'."),
            q("g1-17", "Requests are made through the ______.", ["staff portal", "portal"], "'submit a request through the staff portal'."),
            q("g1-18", "Requests must be submitted at least ______ in advance.", ["two weeks", "2 weeks"], "'at least two weeks before the first day you wish to take off'."),
            q("g1-19", "Requests for over ten days also need approval from the ______ manager.", ["department"], "'must be approved by your department manager as well as your line manager'."),
            q("g1-20", "Carried-over leave must be used by the end of ______.", ["June"], "'these must be used by the end of June'."),
            q("g1-21", "If you are ill during leave, provide a ______ when you return.", ["doctor's note", "doctors note", "doctor note"], "'provide a doctor's note on your return'."),
          ],
        },
      ],
    },
    {
      id: "section-2b",
      title: "Section 2 (cont.)",
      passage: {
        title: "Staff Handbook: Working from Home",
        paragraphs: [
          { text: "Employees whose roles allow it may work from home for up to two days per week, subject to agreement with their line manager. Staff in their first three months of employment are expected to work in the office full-time so that they can get to know their team and complete their training." },
          { text: "The company will provide a laptop and, on request, a monitor and an office chair. Staff are responsible for making sure that their home workspace is safe; a short online safety check must be completed before working from home for the first time. Equipment must be returned when an employee leaves the company." },
          { text: "When working from home, employees must be available during core hours of 10 am to 4 pm and should keep their online calendar up to date. Confidential documents must not be printed at home. The company does not contribute to household costs such as electricity or internet bills." },
        ],
      },
      groups: [
        choose([
          mcq("g1-22", "Who must work in the office every day?", ["Staff during core hours", "New employees in their first three months", "Line managers", "Staff without a laptop"], "B", "'Staff in their first three months of employment are expected to work in the office full-time'."),
          mcq("g1-23", "What must staff do before working from home for the first time?", ["Buy an office chair", "Complete an online safety check", "Attend a training course", "Sign a new contract"], "B", "'a short online safety check must be completed before working from home for the first time'."),
          mcq("g1-24", "Which statement is correct?", ["The company pays part of internet bills.", "Confidential documents may be printed at home if stored safely.", "Staff must be available from 10 am to 4 pm.", "All staff may work from home three days a week."], "C", "'employees must be available during core hours of 10 am to 4 pm'."),
        ]),
        {
          type: "completion",
          instructions: "Answer the questions below. Choose words from the text for each answer.",
          wordLimit: 2,
          questions: [
            q("g1-25", "Apart from a monitor, what other item can staff request?", ["office chair", "chair"], "'on request, a monitor and an office chair'."),
            q("g1-26", "What should employees keep up to date while working from home?", ["online calendar", "calendar"], "'should keep their online calendar up to date'."),
            q("g1-27", "What must be returned when an employee leaves the company?", ["equipment", "the equipment"], "'Equipment must be returned when an employee leaves the company'."),
          ],
        },
      ],
    },
    {
      id: "section-3",
      title: "Section 3",
      passage: {
        title: "Libraries: More Than Books",
        paragraphs: [
          { label: "A", text: "Libraries have existed for thousands of years, but for most of that time they were private collections belonging to rulers, religious institutions or wealthy individuals. Ordinary people rarely had access to them. The idea that anyone should be able to walk into a library and borrow a book free of charge is relatively recent, dating largely from the nineteenth century." },
          { label: "B", text: "In Britain, the Public Libraries Act of 1850 allowed town councils to establish free libraries funded by local taxes. Progress was slow at first, because councils had to hold a public vote before raising the tax, and many were reluctant. The movement received a major boost from the Scottish-American businessman Andrew Carnegie, who paid for the construction of more than 2,500 library buildings around the world between 1883 and 1929, on condition that local authorities provided the land and paid for the running costs." },
          { label: "C", text: "Early public libraries were often strict places. In many, readers could not take books from the shelves themselves; they had to look up a title in a catalogue and ask a member of staff to fetch it. Silence was enforced, and some libraries required borrowers to provide a reference from a respectable person before they could join. The open-shelf system, in which readers browse freely, became common only in the early twentieth century." },
          { label: "D", text: "Over the past three decades, libraries have faced new challenges. The internet has made vast amounts of information available at home, and the number of books borrowed has fallen in many countries. At the same time, budget cuts have led to the closure of hundreds of branches. Some commentators have predicted that the public library will soon disappear altogether." },
          { label: "E", text: "Yet many libraries have adapted by expanding what they offer. Alongside books, they now provide free computer and internet access, which is particularly important for people who do not have these at home and need them to apply for jobs or government services. Many run activities such as children's reading groups, language classes for newcomers and help sessions for people learning to use technology. Some lend unusual items, from musical instruments to gardening tools." },
          { label: "F", text: "Library buildings themselves are changing. Newer libraries are often designed as community hubs, with cafés, meeting rooms and spaces where noise is permitted. Some librarians admit that this has caused tension with users who come to the library for quiet study, and many buildings now include separate silent areas." },
          { label: "G", text: "Supporters argue that the library's most valuable role today is as one of the few indoor public spaces where people can spend time without being expected to buy anything. For students without a quiet place to work at home, older people living alone, and families looking for free activities, the library offers somewhere warm, safe and welcoming. Seen in this way, the decline in book borrowing does not mean the library has lost its purpose; it means that its purpose has changed." },
        ],
      },
      groups: [
        {
          type: "matching",
          instructions: "The text has seven paragraphs, A–G. Choose the correct heading for paragraphs B–G from the list of headings below.",
          options: [
            { id: "i", text: "The most popular books of the nineteenth century" },
            { id: "ii", text: "New services for changing needs" },
            { id: "iii", text: "Rules that would surprise modern readers" },
            { id: "iv", text: "A place to be, not only a place to borrow" },
            { id: "v", text: "A wealthy supporter and his conditions" },
            { id: "vi", text: "How libraries decide which books to buy" },
            { id: "vii", text: "Designing buildings for different kinds of users" },
            { id: "viii", text: "Threats to the library's future" },
          ],
          questions: [
            q("g1-28", "Paragraph B", "v", "Paragraph B describes Andrew Carnegie's funding and the conditions he set."),
            q("g1-29", "Paragraph C", "iii", "Paragraph C describes strict rules such as closed shelves and references for borrowers."),
            q("g1-30", "Paragraph D", "viii", "Paragraph D: falling borrowing, closures and predictions that libraries will disappear."),
            q("g1-31", "Paragraph E", "ii", "Paragraph E: computer access, classes and lending unusual items."),
            q("g1-32", "Paragraph F", "vii", "Paragraph F: community hubs with noisy spaces plus separate silent areas."),
            q("g1-33", "Paragraph G", "iv", "Paragraph G: one of the few places to spend time without being expected to buy anything."),
          ],
        },
        {
          type: "completion",
          instructions: "Complete the summary below. Choose ONE WORD ONLY from the text for each answer.",
          title: "The early history of public libraries",
          wordLimit: 1,
          questions: [
            q("g1-34", "An 1850 Act allowed British councils to pay for libraries through local ______.", ["taxes", "tax"], "Paragraph B: 'free libraries funded by local taxes'."),
            q("g1-35", "Carnegie's support depended on local authorities providing the ______ and running costs.", ["land"], "Paragraph B: 'local authorities provided the land and paid for the running costs'."),
            q("g1-36", "Readers had to look up books in a ______ and ask staff to fetch them.", ["catalogue", "catalog"], "Paragraph C: 'look up a title in a catalogue'."),
            q("g1-37", "Some libraries required a ______ from a respectable person before someone could join.", ["reference"], "Paragraph C: 'a reference from a respectable person'."),
          ],
        },
        choose([
          mcq("g1-38", "Why was progress slow after the 1850 Act?", ["There were not enough books.", "Councils needed a public vote before raising the tax.", "Carnegie refused to help.", "Librarians were difficult to train."], "B", "Paragraph B: 'councils had to hold a public vote before raising the tax'."),
          mcq("g1-39", "What does the writer say about free internet access in libraries?", ["It has replaced book lending.", "It is especially important for people without access at home.", "It is only available to children.", "It has caused libraries to close."], "B", "Paragraph E: it is 'particularly important for people who do not have these at home'."),
          mcq("g1-40", "What is the main point of the final paragraph?", ["Book borrowing will soon increase again.", "Libraries should charge for some services.", "The library's role has changed rather than disappeared.", "Libraries are mainly used by students."], "C", "Paragraph G: 'its purpose has changed'."),
        ]),
      ],
    },
  ],
};

// ─── General Training Test 2 ────────────────────────────────────────────────

const general2: ExamTest = {
  durationMinutes: 60,
  scoring: "ielts-general-reading",
  sections: [
    {
      id: "section-1a",
      title: "Section 1",
      passage: {
        title: "CityBike Share: Frequently Asked Questions",
        paragraphs: [
          { text: "How do I hire a bike? Download the CityBike app, create an account and add a payment card. To unlock a bike, scan the code on the handlebars. You can also hire a bike at any docking station using a contactless bank card, without downloading the app." },
          { text: "How much does it cost? Each journey costs £1.50 for the first 30 minutes and £1 for each additional 30 minutes. A monthly pass costs £20 and includes unlimited journeys of up to 45 minutes each." },
          { text: "Where can I leave the bike? Bikes must be returned to a docking station. If the station you arrive at is full, the app will show nearby stations with free spaces and give you 15 extra minutes at no charge to reach one." },
          { text: "Do I need a helmet? Helmets are not provided and are not required by law, but we strongly recommend wearing one." },
          { text: "Who can use the scheme? Riders must be aged 16 or over. Children under 16 may ride only if they are accompanied by an adult on a separate bike." },
          { text: "What happens if a bike is damaged? Report any problem using the app or the button on the docking station. You will not be charged for faults you did not cause." },
        ],
      },
      groups: [
        tfng([
          q("g2-1", "It is possible to hire a bike without using the app.", "TRUE", "'You can also hire a bike at any docking station using a contactless bank card, without downloading the app.'"),
          q("g2-2", "Without a pass, a 60-minute journey costs £2.50.", "TRUE", "£1.50 for the first 30 minutes plus £1 for the next 30 minutes."),
          q("g2-3", "The monthly pass allows journeys of any length.", "FALSE", "The pass covers 'journeys of up to 45 minutes each'."),
          q("g2-4", "The app shows how many bikes are available at each station.", "NOT GIVEN", "The app shows stations with free spaces for returning bikes; available bikes are not mentioned."),
          q("g2-5", "Helmets can be borrowed from docking stations.", "FALSE", "'Helmets are not provided'."),
          q("g2-6", "Most riders choose to wear a helmet.", "NOT GIVEN", "The text recommends helmets but says nothing about how many riders wear them."),
          q("g2-7", "Children under 16 can never use the scheme.", "FALSE", "They may ride 'if they are accompanied by an adult on a separate bike'."),
        ]),
      ],
    },
    {
      id: "section-1b",
      title: "Section 1 (cont.)",
      passage: {
        title: "Places to Eat in Harbourside",
        paragraphs: [
          { label: "A", text: "The Olive Tree. Mediterranean dishes, open every day for lunch and dinner. In summer, enjoy your meal in our large garden. Free parking for customers." },
          { label: "B", text: "Golden Lotus. Thai and Vietnamese food, dinner only; closed on Mondays. Every dish can be prepared without meat on request. Booking is essential at weekends." },
          { label: "C", text: "Harbour Kitchen. Fresh seafood with views over the harbour. A set lunch menu is available on weekdays for £15. Children's menu available." },
          { label: "D", text: "The Corner Café. Breakfast and lunch, 7 am to 3 pm. Takeaway available. All our cakes are baked on the premises every morning." },
          { label: "E", text: "Spice Route. Indian cuisine, open until midnight on Fridays and Saturdays. Free delivery within three miles for orders over £25. Cooking classes on the first Sunday of every month." },
        ],
      },
      groups: [
        {
          type: "matching",
          instructions: "Look at the five places to eat, A–E. Which place is described in each statement below? You may use any letter more than once.",
          options: [
            { id: "A", text: "The Olive Tree" },
            { id: "B", text: "Golden Lotus" },
            { id: "C", text: "Harbour Kitchen" },
            { id: "D", text: "The Corner Café" },
            { id: "E", text: "Spice Route" },
          ],
          questions: [
            q("g2-8", "You can eat outside here.", "A", "The Olive Tree: 'enjoy your meal in our large garden'."),
            q("g2-9", "This place offers lessons.", "E", "Spice Route: 'Cooking classes on the first Sunday of every month'."),
            q("g2-10", "There is a cheaper meal option on weekdays.", "C", "Harbour Kitchen: 'A set lunch menu is available on weekdays for £15'."),
            q("g2-11", "This place is not open in the evening.", "D", "The Corner Café is open 7 am to 3 pm."),
            q("g2-12", "Food can be brought to your home.", "E", "Spice Route: 'Free delivery within three miles'."),
            q("g2-13", "You must reserve a table on some days.", "B", "Golden Lotus: 'Booking is essential at weekends'."),
            q("g2-14", "There is special food for young diners.", "C", "Harbour Kitchen: 'Children's menu available'."),
          ],
        },
      ],
    },
    {
      id: "section-2a",
      title: "Section 2",
      passage: {
        title: "Brightwater Hotel: Your First Day",
        paragraphs: [
          { text: "Please arrive at the staff entrance at the rear of the building at 8.30 am, where you will be met by a member of the HR team. Bring your passport or another form of photo identification, together with your bank details so that we can set up your salary payments." },
          { text: "Your first morning will be spent on an induction session covering hotel policies, health and safety, and customer service standards. After lunch, which is provided free of charge in the staff canteen, you will join your department and be introduced to your supervisor, who will be your main point of contact during your three-month probation period." },
          { text: "Uniforms will be issued on your first day. Staff are responsible for keeping uniforms clean, although the hotel laundry will wash them free of charge if they are left in the marked bags by 9 am. Name badges must be worn at all times when on duty." },
          { text: "Lockers are available in the staff changing rooms. Please note that the hotel cannot accept responsibility for valuables left in lockers, and staff are advised not to bring large amounts of cash to work." },
        ],
      },
      groups: [
        {
          type: "completion",
          instructions: "Complete the notes below. Choose words from the text for each answer.",
          title: "First day checklist",
          wordLimit: 2,
          questions: [
            q("g2-15", "Use the staff entrance at the ______ of the building.", ["rear", "back"], "'the staff entrance at the rear of the building'."),
            q("g2-16", "Bring photo identification and your ______.", ["bank details"], "'together with your bank details'."),
            q("g2-17", "The induction covers policies, health and safety, and customer service ______.", ["standards"], "'customer service standards'."),
            q("g2-18", "Free lunch is provided in the ______.", ["staff canteen", "canteen"], "'provided free of charge in the staff canteen'."),
            q("g2-19", "Your supervisor is your main contact during your ______.", ["probation period", "probation"], "'your main point of contact during your three-month probation period'."),
            q("g2-20", "Uniforms left in marked bags by 9 am are washed by the ______.", ["hotel laundry", "laundry"], "'the hotel laundry will wash them free of charge'."),
          ],
        },
      ],
    },
    {
      id: "section-2b",
      title: "Section 2 (cont.)",
      passage: {
        title: "Fire Safety: What All Staff Must Know",
        paragraphs: [
          { text: "The fire alarm is tested every Tuesday at 11 am. During the test, the alarm sounds for no more than ten seconds and no action is required. If the alarm sounds at any other time, or for longer than ten seconds, you must treat it as a real emergency." },
          { text: "On hearing the alarm, stop work immediately and leave the building by the nearest safe exit. Do not use the lifts. Do not stop to collect personal belongings. Guests may need assistance, particularly those with mobility difficulties; the reception team holds a list of guests who have asked for help in an emergency." },
          { text: "Assemble at the meeting point in the main car park, opposite the front entrance. Supervisors will check that all members of their team are present and report to the fire marshal. Do not re-enter the building until the fire marshal tells you that it is safe to do so." },
          { text: "All staff must complete fire safety training within their first week and attend a refresher session once a year. Fire extinguishers should only be used by staff who have been trained to do so, and only if it is safe." },
        ],
      },
      groups: [
        choose([
          mcq("g2-21", "What should staff do when the alarm sounds briefly at 11 am on a Tuesday?", ["Leave by the nearest exit", "Nothing", "Report to reception", "Call the fire marshal"], "B", "During the weekly test, 'no action is required'."),
          mcq("g2-22", "Who keeps a list of guests who need help in an emergency?", ["Supervisors", "The fire marshal", "The reception team", "The HR team"], "C", "'the reception team holds a list of guests who have asked for help'."),
          mcq("g2-23", "Where is the assembly point?", ["At the rear staff entrance", "In the main car park", "In the staff canteen", "In reception"], "B", "'Assemble at the meeting point in the main car park'."),
          mcq("g2-24", "Who decides when staff can go back into the building?", ["Their supervisor", "The hotel manager", "The fire marshal", "The reception team"], "C", "'Do not re-enter the building until the fire marshal tells you that it is safe'."),
        ]),
        {
          type: "completion",
          instructions: "Answer the questions below. Choose words from the text for each answer.",
          wordLimit: 3,
          questions: [
            q("g2-25", "What must staff not use when leaving the building?", ["lifts", "the lifts"], "'Do not use the lifts.'"),
            q("g2-26", "How often must staff attend a refresher session?", ["once a year", "every year", "annually"], "'attend a refresher session once a year'."),
            q("g2-27", "What must staff have had before using a fire extinguisher?", ["training", "fire safety training"], "Extinguishers 'should only be used by staff who have been trained to do so'."),
          ],
        },
      ],
    },
    {
      id: "section-3",
      title: "Section 3",
      passage: {
        title: "Why Habits Are Hard to Break",
        paragraphs: [
          { label: "A", text: "Around 40 per cent of the actions people perform each day are not conscious decisions but habits, according to research by psychologists at Duke University in the United States. Brushing teeth, making coffee, checking a phone: many routine behaviours happen almost automatically, freeing the mind to think about other things. This efficiency is useful, but it also explains why bad habits are so difficult to change." },
          { label: "B", text: "Psychologists describe habits as a loop with three parts. First comes a cue — a trigger such as a time of day, a place or a feeling. The cue prompts a routine, which is the behaviour itself. Finally there is a reward, which teaches the brain that the loop is worth repeating. Over time, the link between cue and routine becomes so strong that the behaviour begins as soon as the cue appears, often before the person is aware of it." },
          { label: "C", text: "How long does it take to form a new habit? A popular claim says 21 days, but this figure has little scientific support. In a study at University College London, volunteers chose a new daily behaviour, such as eating a piece of fruit with lunch or going for a run before dinner, and recorded each day whether they had done it. On average, it took 66 days for the behaviour to become automatic, but the range was very wide — from 18 days to more than 250. Simpler behaviours generally became habits more quickly. Encouragingly, missing a single day did not significantly affect the process." },
          { label: "D", text: "Willpower alone is a poor tool for changing habits. Many people believe that those with strong self-control resist temptation more often, but some research suggests the opposite: people who score highly on tests of self-control appear to face fewer temptations in the first place, because they have arranged their lives to avoid them. Someone trying to eat less sugar, for example, may succeed more easily by not keeping sweets in the house than by relying on resisting them every evening." },
          { label: "E", text: "This insight lies behind a technique that psychologists call changing the environment. Making a desired behaviour easier — leaving running shoes by the door, or placing fruit at eye level in the kitchen — increases the chance that it will happen. Making an unwanted behaviour harder, by adding even small obstacles, can reduce it. In one experiment, moving a bowl of sweets just two metres away from office workers' desks significantly reduced how many they ate." },
          { label: "F", text: "Another effective method is to link a new behaviour to an existing habit, a technique sometimes called habit stacking. Rather than deciding vaguely to 'meditate more', a person might decide to meditate for one minute immediately after making their morning coffee. Because the existing habit already acts as a reliable cue, the new behaviour has a ready-made trigger. Researchers stress that the most effective plans are specific: they state exactly what the person will do, and when and where they will do it." },
        ],
      },
      groups: [
        {
          type: "matching",
          instructions: "The text has six paragraphs, A–F. Which paragraph contains the following information? You may use any letter more than once.",
          options: paragraphOptions("ABCDEF"),
          questions: [
            q("g2-28", "an explanation of why a widely held belief about forming habits is inaccurate", "C", "Paragraph C: the popular '21 days' claim 'has little scientific support'."),
            q("g2-29", "a description of the stages that make up a habit", "B", "Paragraph B: cue, routine and reward."),
            q("g2-30", "an example of how a small physical change affected people's behaviour", "E", "Paragraph E: moving sweets two metres away reduced how many were eaten."),
            q("g2-31", "a figure for the proportion of daily behaviour that is habitual", "A", "Paragraph A: 'Around 40 per cent of the actions people perform each day'."),
            q("g2-32", "a suggestion that people with good self-control may simply avoid temptation", "D", "Paragraph D: they 'face fewer temptations in the first place'."),
            q("g2-33", "advice to make plans that are precise", "F", "Paragraph F: 'the most effective plans are specific'."),
          ],
        },
        {
          type: "completion",
          instructions: "Complete the sentences below. Choose words from the text for each answer.",
          wordLimit: 2,
          questions: [
            q("g2-34", "A habit loop begins with a ______, such as a place or a feeling.", ["cue", "trigger"], "Paragraph B: 'First comes a cue — a trigger such as a time of day, a place or a feeling'."),
            q("g2-35", "The ______ teaches the brain that the loop is worth repeating.", ["reward"], "Paragraph B: 'there is a reward, which teaches the brain that the loop is worth repeating'."),
            q("g2-36", "In the UCL study, missing a single ______ did not seriously affect habit formation.", ["day"], "Paragraph C: 'missing a single day did not significantly affect the process'."),
            q("g2-37", "Leaving ______ by the door can make exercise more likely.", ["running shoes"], "Paragraph E: 'leaving running shoes by the door'."),
          ],
        },
        choose([
          mcq("g2-38", "What did the University College London study find?", ["All habits took 21 days to form.", "The time needed varied greatly between people and behaviours.", "Running habits formed the fastest.", "Missing one day meant starting again."], "B", "Paragraph C: 'the range was very wide — from 18 days to more than 250'."),
          mcq("g2-39", "According to paragraph D, why might people with high self-control succeed?", ["They have stronger willpower in the evening.", "They arrange their lives so they face fewer temptations.", "They naturally eat less sugar.", "They score higher on memory tests."], "B", "Paragraph D: 'they have arranged their lives to avoid them'."),
          mcq("g2-40", "What is the main idea of habit stacking?", ["Starting several new habits at once", "Attaching a new behaviour to one you already do", "Meditating for longer each day", "Rewarding yourself after each habit"], "B", "Paragraph F: 'link a new behaviour to an existing habit'."),
        ]),
      ],
    },
  ],
};

// ─── Academic Test 3 ────────────────────────────────────────────────────────

const academic3: ExamTest = {
  durationMinutes: 60,
  scoring: "ielts-academic-reading",
  sections: [
    {
      id: "passage-1",
      title: "Passage 1",
      passage: {
        title: "The Return of the Night Train",
        paragraphs: [
          { label: "A", text: "For much of the twentieth century, overnight trains were a familiar way to travel across Europe. Passengers boarded in the evening, slept in a small cabin or a reclining seat, and woke up hundreds of kilometres away. From the 1990s, however, the network shrank rapidly. Low-cost airlines offered cheap, fast flights between major cities, high-speed rail lines cut daytime journey times, and many state railway companies concluded that sleeper services, with their expensive staff and old carriages, were not worth the cost." },
          { label: "B", text: "In the last decade the trend has begun to reverse. In 2016, the Austrian national railway took over several routes that Germany's operator had abandoned and began expanding its night network under the brand Nightjet. Other operators followed, and new private companies have launched services linking cities such as Amsterdam, Berlin, Brussels and Prague." },
          { label: "C", text: "Environmental concern is the most frequently cited reason for the revival. A journey by electric train generally produces far lower carbon emissions per passenger than the same journey by air, and a growing number of travellers say they are willing to spend more time travelling to reduce their impact. Night trains also have a practical advantage over daytime rail on longer routes: the journey takes place while passengers sleep, so a ten-hour trip costs them no working hours and saves the price of a hotel." },
          { label: "D", text: "Running night trains profitably remains difficult, however. A sleeping car carries far fewer passengers than a daytime carriage of the same length, yet it requires staff throughout the night. Track access charges, the fees operators pay to use the rail network, vary widely from country to country and can make up a large share of a ticket's price. Many routes also cross several borders, which means dealing with different technical systems and regulations." },
          { label: "E", text: "Rolling stock is another obstacle. Few new sleeper carriages were built during the years of decline, so operators have relied on refurbished vehicles, some more than forty years old. New trains are now being delivered, featuring compact private 'mini cabins' for single travellers, but they are expensive and take years to design and approve." },
          { label: "F", text: "Supporters argue that governments should treat night trains like other public infrastructure. Some countries have begun offering subsidies or reducing track access charges for night services. Whether demand will remain strong once the novelty wears off is uncertain, but for now many popular routes are fully booked weeks in advance during the summer." },
        ],
      },
      groups: [
        tfng([
          q("a3-1", "Night trains were a common way to travel across Europe for most of the twentieth century.", "TRUE", "Paragraph A: 'For much of the twentieth century, overnight trains were a familiar way to travel across Europe.'"),
          q("a3-2", "The Austrian railway expanded its night network partly by taking over routes from another operator.", "TRUE", "Paragraph B: it 'took over several routes that Germany's operator had abandoned'."),
          q("a3-3", "Travelling by electric train usually produces more carbon emissions per passenger than flying.", "FALSE", "Paragraph C: it 'generally produces far lower carbon emissions per passenger'."),
          q("a3-4", "Most night train passengers are travelling for business.", "NOT GIVEN", "The passage does not say why passengers travel."),
          q("a3-5", "A sleeping car can carry as many passengers as a daytime carriage of the same length.", "FALSE", "Paragraph D: a sleeping car 'carries far fewer passengers'."),
          q("a3-6", "Some sleeper carriages in use today are more than forty years old.", "TRUE", "Paragraph E: 'refurbished vehicles, some more than forty years old'."),
        ]),
        {
          type: "completion",
          instructions: "Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.",
          title: "Night trains: advantages and challenges",
          wordLimit: 1,
          questions: [
            q("a3-7", "Because passengers sleep on board, night trains save them the cost of a ______.", ["hotel"], "Paragraph C: it 'saves the price of a hotel'."),
            q("a3-8", "Sleeping cars need ______ throughout the night.", ["staff"], "Paragraph D: 'it requires staff throughout the night'."),
            q("a3-9", "Track access ______ are the fees paid to use the rail network.", ["charges"], "Paragraph D: 'Track access charges, the fees operators pay to use the rail network'."),
            q("a3-10", "Routes that cross several ______ involve different systems and regulations.", ["borders"], "Paragraph D: 'Many routes also cross several borders'."),
            q("a3-11", "Operators have relied on ______ vehicles because few new carriages were built.", ["refurbished"], "Paragraph E: 'operators have relied on refurbished vehicles'."),
            q("a3-12", "New trains include 'mini cabins' for ______ travellers.", ["single"], "Paragraph E: 'compact private mini cabins for single travellers'."),
            q("a3-13", "Some countries now offer ______ for night services.", ["subsidies"], "Paragraph F: 'Some countries have begun offering subsidies'."),
          ],
        },
      ],
    },
    {
      id: "passage-2",
      title: "Passage 2",
      passage: {
        title: "Why We Laugh",
        paragraphs: [
          { label: "A", text: "Laughter is one of the most universal human behaviours. Babies begin to laugh at around three to four months old, long before they can speak, and children who are born deaf and blind laugh in much the same way as other children, which suggests that laughter is not simply learned by imitation." },
          { label: "B", text: "Scientists who study laughter have found that most of it has little to do with jokes. The psychologist Robert Provine spent years recording conversations in public places and found that the majority of laughs followed ordinary remarks such as 'See you later' rather than anything particularly funny. In his view, laughter is primarily a social signal that shows friendliness and shared understanding." },
          { label: "C", text: "Support for this view comes from the observation that people are around thirty times more likely to laugh when they are with others than when they are alone. When we do laugh alone, it is often in response to something social, such as a television programme or a message from a friend." },
          { label: "D", text: "Laughter is not unique to humans. The neuroscientist Jaak Panksepp showed that rats make high-pitched sounds, too high for human ears to hear, when they are tickled, and that they seek out the hand that tickles them. Apes such as chimpanzees produce a breathy panting sound during play that many researchers consider an early form of laughter. Human laughter, by contrast, is produced while breathing out in a series of short bursts, which allows the more controlled 'ha-ha-ha' sound." },
          { label: "E", text: "Laughter may also benefit health, although the evidence is more mixed than popular claims suggest. Studies by the psychologist Robin Dunbar found that people who had just laughed together tolerated more pain than those who had watched a neutral film, possibly because laughter triggers the release of endorphins, the body's natural painkillers. Dunbar has also argued that laughter helped early humans maintain social bonds in groups that were too large for grooming alone." },
          { label: "F", text: "Not all laughter is the same. Research by the cognitive neuroscientist Sophie Scott has shown that listeners can usually tell genuine, spontaneous laughter from deliberate, 'posed' laughter, and that the two are produced by partly different systems in the brain. Spontaneous laughter tends to be longer and higher in pitch." },
          { label: "G", text: "Laughter can also spread from person to person. This is one reason why recorded laughter has been added to television comedies for decades: audiences tend to laugh more, and rate jokes as funnier, when they hear others laughing." },
        ],
      },
      groups: [
        {
          type: "matching",
          instructions: "The passage has seven paragraphs, A–G. Which paragraph contains the following information? You may use any letter more than once.",
          options: paragraphOptions("ABCDEFG"),
          questions: [
            q("a3-14", "examples of laughter in animals", "D", "Paragraph D describes tickled rats and playing chimpanzees."),
            q("a3-15", "evidence that laughter is not only learned by copying others", "A", "Paragraph A: children born deaf and blind laugh like other children."),
            q("a3-16", "a reason why recorded laughter is added to television programmes", "G", "Paragraph G: audiences laugh more when they hear others laughing."),
            q("a3-17", "a comparison between laughing alone and laughing with others", "C", "Paragraph C: people are about thirty times more likely to laugh with others."),
            q("a3-18", "a claim that laughter can reduce physical discomfort", "E", "Paragraph E: people who had laughed together tolerated more pain."),
          ],
        },
        {
          type: "matching",
          instructions: "Match each finding or claim with the correct researcher, A–D.",
          options: [
            { id: "A", text: "Robert Provine" },
            { id: "B", text: "Jaak Panksepp" },
            { id: "C", text: "Robin Dunbar" },
            { id: "D", text: "Sophie Scott" },
          ],
          questions: [
            q("a3-19", "Laughter may have helped early humans keep large groups together.", "C", "Dunbar argued laughter helped maintain bonds in groups too large for grooming alone."),
            q("a3-20", "Most laughter does not follow anything funny.", "A", "Provine found most laughs followed ordinary remarks."),
            q("a3-21", "People can usually tell real laughter from forced laughter.", "D", "Scott found listeners can tell spontaneous from posed laughter."),
            q("a3-22", "Animals that are tickled appear to want more.", "B", "Panksepp's rats 'seek out the hand that tickles them'."),
          ],
        },
        {
          type: "completion",
          instructions: "Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.",
          title: "Facts about laughter",
          wordLimit: 1,
          questions: [
            q("a3-23", "Babies start to laugh at around three to four ______ old.", ["months"], "Paragraph A: 'at around three to four months old'."),
            q("a3-24", "Human laughter is produced while breathing ______.", ["out"], "Paragraph D: 'produced while breathing out in a series of short bursts'."),
            q("a3-25", "After laughing together, people could tolerate more ______.", ["pain"], "Paragraph E: they 'tolerated more pain'."),
            q("a3-26", "Spontaneous laughter is usually longer and higher in ______.", ["pitch"], "Paragraph F: 'longer and higher in pitch'."),
          ],
        },
      ],
    },
    {
      id: "passage-3",
      title: "Passage 3",
      passage: {
        title: "Should Museums Return Their Treasures?",
        paragraphs: [
          { text: "Walk through almost any major museum in Europe or North America and you will find objects that were taken from other parts of the world during periods of colonial rule or war. Some were bought, and some were given as gifts, but many were removed without the consent of the people who made or owned them. In recent years, calls for these objects to be returned have grown louder, and a number of museums have begun to respond." },
          { text: "In 2022, Germany returned more than twenty bronze sculptures to Nigeria. They were part of a collection known as the Benin Bronzes, which British soldiers looted from the Kingdom of Benin in 1897 and which were later sold to museums around the world. Several other European institutions have made similar decisions. Such returns would have seemed unthinkable twenty years ago, when most museum directors argued that their collections belonged to all of humanity and were best displayed together." },
          { text: "That argument, often described as the 'universal museum' idea, still has supporters. They point out that a visitor to a large museum can compare objects from many civilisations in a single afternoon, and that some objects have been better protected in museums than they might have been elsewhere. I find the first point reasonable but the second unconvincing. The fact that an object was well cared for does not change how it was obtained, and many countries now have museums fully capable of preserving their own heritage." },
          { text: "Critics of return also warn that if museums begin returning objects, they will face an endless series of claims and their collections will be emptied. In my view, this fear is exaggerated. Most claims concern a relatively small number of objects with clearly documented histories of looting, and each can be considered on its own evidence. Museums already research the history of objects before acquiring them; the same research can be applied to objects already in their collections." },
          { text: "Return need not mean the end of international exchange. Some museums have arranged long-term loans, in which an object goes back to its country of origin and is later lent for exhibitions elsewhere. Digital technology also allows high-quality 3D scans to be shared, though I would not suggest that a digital copy is an adequate substitute for the original object." },
          { text: "Ultimately, the question is less about where objects are displayed than about who has the right to decide. For too long, that decision was made only by the institutions that held the objects. A fairer process would give the communities from which they came a genuine voice, even when the outcome is not a full return." },
        ],
      },
      groups: [
        choose([
          mcq("a3-27", "What does the writer say about how museum objects were obtained?", ["All of them were stolen.", "Some were bought or given, but many were taken without consent.", "Most of them were gifts.", "They were mostly made in Europe."], "B", "Paragraph 1: 'Some were bought, and some were given as gifts, but many were removed without the consent...'."),
          mcq("a3-28", "The writer mentions Germany's return of bronze sculptures as an example of", ["a change in museums' attitudes.", "a failed agreement between countries.", "the universal museum idea.", "a short-term loan."], "A", "Paragraph 2: such returns 'would have seemed unthinkable twenty years ago'."),
          mcq("a3-29", "According to the 'universal museum' idea, collections", ["should be returned to their countries of origin.", "belong to all of humanity and are best displayed together.", "should be digitised and shared online.", "should be free to visit."], "B", "Paragraph 2: directors argued collections 'belonged to all of humanity and were best displayed together'."),
          mcq("a3-30", "How, according to the writer, can museums assess claims for return?", ["By refusing all claims", "By using the same research they carry out before acquiring objects", "By holding public votes", "By asking other museums for advice"], "B", "Paragraph 4: 'the same research can be applied to objects already in their collections'."),
        ]),
        ynng([
          q("a3-31", "Being able to compare objects from many civilisations in one place is a reasonable argument.", "YES", "Paragraph 3: 'I find the first point reasonable'."),
          q("a3-32", "Objects that were well looked after in museums should therefore stay there.", "NO", "Paragraph 3: good care 'does not change how it was obtained'."),
          q("a3-33", "Returning objects will inevitably empty museum collections.", "NO", "Paragraph 4: 'this fear is exaggerated'."),
          q("a3-34", "Long-term loans attract more visitors than permanent displays.", "NOT GIVEN", "The writer mentions loans but does not compare visitor numbers."),
          q("a3-35", "Many countries of origin can now look after their own heritage.", "YES", "Paragraph 3: 'many countries now have museums fully capable of preserving their own heritage'."),
        ]),
        {
          type: "matching",
          instructions: "Complete each sentence with the correct ending, A–G.",
          options: [
            { id: "A", text: "would receive an endless series of claims." },
            { id: "B", text: "give communities of origin a real voice." },
            { id: "C", text: "in 1897, and they were later sold to museums." },
            { id: "D", text: "require every object to be returned." },
            { id: "E", text: "believed collections were best displayed together." },
            { id: "F", text: "were made by European artists." },
            { id: "G", text: "objects to be shared between countries after a return." },
          ],
          questions: [
            q("a3-36", "British soldiers took the Benin Bronzes", "C", "Paragraph 2: looted 'in 1897 and ... later sold to museums around the world'."),
            q("a3-37", "Twenty years ago, most museum directors", "E", "Paragraph 2: they argued collections 'were best displayed together'."),
            q("a3-38", "Critics of return fear that museums", "A", "Paragraph 4: 'they will face an endless series of claims'."),
            q("a3-39", "Long-term loans allow", "G", "Paragraph 5: an object goes back and 'is later lent for exhibitions elsewhere'."),
            q("a3-40", "A fairer decision-making process would", "B", "Paragraph 6: 'give the communities from which they came a genuine voice'."),
          ],
        },
      ],
    },
  ],
};

// ─── General Training Test 3 ────────────────────────────────────────────────

const general3: ExamTest = {
  durationMinutes: 60,
  scoring: "ielts-general-reading",
  sections: [
    {
      id: "section-1a",
      title: "Section 1",
      passage: {
        title: "Island Ferries: Timetable Information",
        paragraphs: [
          { text: "Ferries run between Portside and Gull Island every hour from 7 am to 9 pm between 1 June and 15 September. Outside these dates, the last departure from Portside is at 6 pm." },
          { text: "Tickets can be bought online or at the ticket office at Portside harbour. Tickets bought online are 10% cheaper. A return ticket is valid for one month." },
          { text: "Bicycles travel free of charge, but there is a fee of £15 each way for cars, which must be booked at least 24 hours in advance. Foot passengers do not need to book." },
          { text: "Dogs are welcome on the outside deck but must be kept on a lead. The café on board sells snacks and hot drinks; it does not accept cash." },
          { text: "The crossing takes about 40 minutes, although journeys may be delayed or cancelled in strong winds. Updates are posted on our website and social media." },
        ],
      },
      groups: [
        tfng([
          q("g3-1", "In summer, the last ferry from Portside leaves at 9 pm.", "TRUE", "Ferries run 'every hour from 7 am to 9 pm' between June and mid-September."),
          q("g3-2", "Tickets cost less when bought online.", "TRUE", "'Tickets bought online are 10% cheaper.'"),
          q("g3-3", "A return ticket must be used within one week.", "FALSE", "'A return ticket is valid for one month.'"),
          q("g3-4", "Passengers must pay to take a bicycle on the ferry.", "FALSE", "'Bicycles travel free of charge.'"),
          q("g3-5", "Cars must be booked at least a day before travel.", "TRUE", "Cars 'must be booked at least 24 hours in advance'."),
          q("g3-6", "Dogs are allowed inside the passenger lounge.", "NOT GIVEN", "The text only says dogs are welcome on the outside deck."),
          q("g3-7", "Delays are announced to passengers by text message.", "NOT GIVEN", "Updates are posted on the website and social media; text messages are not mentioned."),
        ]),
      ],
    },
    {
      id: "section-1b",
      title: "Section 1 (cont.)",
      passage: {
        title: "Fitness Centres in Riverton",
        paragraphs: [
          { label: "A", text: "Peak Fitness. Open 24 hours a day, every day. No contract: pay month by month. Personal trainer sessions are available at an extra cost." },
          { label: "B", text: "AquaLife Centre. 25-metre pool with swimming lessons for adults and children. Family memberships available." },
          { label: "C", text: "Studio Nine. Yoga and pilates only. Classes have a maximum of 12 people. Your first class is free." },
          { label: "D", text: "CityCycle. Indoor cycling classes to music. Showers with free towels. Students get 25% off membership." },
          { label: "E", text: "Greenway Sports Club. Outdoor tennis courts and a running track. Free parking. Membership includes two guest passes every month." },
        ],
      },
      groups: [
        {
          type: "matching",
          instructions: "Look at the five fitness centres, A–E. For which centre is each statement true? You may use any letter more than once.",
          options: [
            { id: "A", text: "Peak Fitness" },
            { id: "B", text: "AquaLife Centre" },
            { id: "C", text: "Studio Nine" },
            { id: "D", text: "CityCycle" },
            { id: "E", text: "Greenway Sports Club" },
          ],
          questions: [
            q("g3-8", "You can try a class without paying.", "C", "Studio Nine: 'Your first class is free.'"),
            q("g3-9", "You can go there at any time of day or night.", "A", "Peak Fitness is 'Open 24 hours a day'."),
            q("g3-10", "Students can get a reduced price.", "D", "CityCycle: 'Students get 25% off membership.'"),
            q("g3-11", "Members can sometimes bring a friend.", "E", "Greenway membership 'includes two guest passes every month'."),
            q("g3-12", "There is a limit on how many people join a class.", "C", "Studio Nine classes have 'a maximum of 12 people'."),
            q("g3-13", "Children can have lessons here.", "B", "AquaLife offers 'swimming lessons for adults and children'."),
            q("g3-14", "Towels are provided.", "D", "CityCycle has 'Showers with free towels'."),
          ],
        },
      ],
    },
    {
      id: "section-2a",
      title: "Section 2",
      passage: {
        title: "Staff Guide: Claiming Expenses",
        paragraphs: [
          { text: "Staff who pay for work-related costs themselves can claim the money back through the expenses system. Claims must be submitted within 30 days of the expense, together with a photo or scan of the receipt. Claims without a receipt will only be accepted for amounts under £10." },
          { text: "Travel: standard-class rail tickets are reimbursed. First-class travel requires written approval from your manager before the journey. If you use your own car, you can claim 45p per mile." },
          { text: "Meals: when travelling for work, you may claim up to £25 per day for meals. Alcohol cannot be claimed." },
          { text: "Approved claims are paid with your monthly salary. Claims submitted after the 20th of the month will be paid the following month." },
        ],
      },
      groups: [
        {
          type: "completion",
          instructions: "Complete the notes below. Choose words and/or a number from the text for each answer.",
          title: "Expenses: key rules",
          wordLimit: 2,
          questions: [
            q("g3-15", "Submit claims within ______ days of the expense.", ["30", "thirty"], "'Claims must be submitted within 30 days of the expense.'"),
            q("g3-16", "Include a photo or scan of the ______.", ["receipt"], "'together with a photo or scan of the receipt'."),
            q("g3-17", "First-class travel needs written ______ from your manager.", ["approval"], "'First-class travel requires written approval from your manager.'"),
            q("g3-18", "Using your own car: ______ per mile.", ["45p", "45 pence"], "'you can claim 45p per mile'."),
            q("g3-19", "Meals: up to £______ per day.", ["25"], "'up to £25 per day for meals'."),
            q("g3-20", "Claims made after the ______ of the month are paid the next month.", ["20th", "20"], "'Claims submitted after the 20th of the month will be paid the following month.'"),
          ],
        },
      ],
    },
    {
      id: "section-2b",
      title: "Section 2 (cont.)",
      passage: {
        title: "Health and Safety: Working at a Computer",
        paragraphs: [
          { text: "Using a computer for long periods can cause eye strain, back pain and problems with the wrists. To reduce the risks, position your screen at arm's length, with the top of the screen at or slightly below eye level." },
          { text: "Adjust your chair so that your feet rest flat on the floor and your knees are at about the same height as your hips. Footrests are available from the facilities team." },
          { text: "Follow the 20-20-20 rule: every 20 minutes, look at something about 20 feet (six metres) away for 20 seconds. Take a short break from the screen at least once an hour; this can include other tasks, such as making phone calls." },
          { text: "All staff who use a computer for more than an hour a day are entitled to a free eye test, paid for by the company. Book it through the HR portal. If you need glasses for screen work, keep the receipt, as the company will contribute up to £60 towards them." },
        ],
      },
      groups: [
        choose([
          mcq("g3-21", "Where should the top of the screen be?", ["Well above eye level", "At or slightly below eye level", "At desk height", "At knee height"], "B", "'with the top of the screen at or slightly below eye level'."),
          mcq("g3-22", "Who can provide a footrest?", ["The HR team", "The facilities team", "Your line manager", "The IT department"], "B", "'Footrests are available from the facilities team.'"),
          mcq("g3-23", "How long should you look at a distant object under the 20-20-20 rule?", ["20 minutes", "20 seconds", "One hour", "Two minutes"], "B", "'look at something about 20 feet ... away for 20 seconds'."),
          mcq("g3-24", "Which activity can count as a break from the screen?", ["Checking emails", "Making phone calls", "Reading reports on screen", "Typing notes"], "B", "A break 'can include other tasks, such as making phone calls'."),
        ]),
        {
          type: "completion",
          instructions: "Answer the questions below. Choose words and/or a number from the text for each answer.",
          wordLimit: 3,
          questions: [
            q("g3-25", "What can staff who use a computer for over an hour a day get for free?", ["eye test", "an eye test", "free eye test"], "'entitled to a free eye test'."),
            q("g3-26", "Where should staff book this?", ["HR portal", "the HR portal"], "'Book it through the HR portal.'"),
            q("g3-27", "What is the most the company will contribute towards glasses?", ["£60", "60"], "'the company will contribute up to £60 towards them'."),
          ],
        },
      ],
    },
    {
      id: "section-3",
      title: "Section 3",
      passage: {
        title: "Volunteering: Who Benefits?",
        paragraphs: [
          { label: "A", text: "Around the world, millions of people give their time without pay to charities, schools, hospitals and community groups. In many countries, volunteering is so common that it is estimated to be worth billions in economic terms, because volunteers carry out work that would otherwise have to be paid for or would not be done at all." },
          { label: "B", text: "Volunteers are motivated by many different factors. Surveys consistently show that the most common reason is a wish to help others or to support a cause the person cares about. However, other motivations are also important, including making friends, gaining work experience and learning new skills. Researchers stress that there is nothing wrong with these personal motives; volunteers who gain something themselves are often more likely to keep volunteering." },
          { label: "C", text: "There is growing evidence that volunteering benefits the volunteers themselves. Several large studies have found that people who volunteer report higher life satisfaction and lower rates of depression than those who do not. Among older adults, regular volunteering has been linked to better physical health. However, researchers caution that healthier, happier people may simply be more likely to volunteer in the first place, so the direction of cause and effect is not fully clear." },
          { label: "D", text: "Young people can gain particular advantages. Volunteering offers a way to try out different types of work, and many employers say they value the experience, especially for applicants with little paid employment history. Some universities also take volunteering into account when considering applications." },
          { label: "E", text: "Organisations that rely on volunteers face their own challenges. Volunteers need training, supervision and support, and these cost time and money. Many charities report that it has become harder to recruit people for regular, long-term roles, as more potential volunteers prefer short, flexible activities that fit around busy lives." },
          { label: "F", text: "In response, a number of organisations now offer 'micro-volunteering': short tasks that can be done online or in a few minutes, such as translating a document or checking photographs for a scientific project. Supporters argue that this widens participation, although critics point out that some kinds of work, such as mentoring a young person, depend on long-term relationships that short tasks cannot replace." },
        ],
      },
      groups: [
        {
          type: "matching",
          instructions: "The text has six paragraphs, A–F. Choose the correct heading for each paragraph from the list of headings below.",
          options: [
            { id: "i", text: "Government rules on volunteering" },
            { id: "ii", text: "A route into employment and education" },
            { id: "iii", text: "The value of volunteers' unpaid work" },
            { id: "iv", text: "New forms of involvement and their limits" },
            { id: "v", text: "Possible effects on wellbeing, with a caution" },
            { id: "vi", text: "How volunteers are paid" },
            { id: "vii", text: "The practical demands on organisations" },
            { id: "viii", text: "Personal reasons for giving time" },
          ],
          questions: [
            q("g3-28", "Paragraph A", "iii", "Paragraph A: volunteering is worth billions because of the work volunteers do."),
            q("g3-29", "Paragraph B", "viii", "Paragraph B lists motivations such as helping others, friends and skills."),
            q("g3-30", "Paragraph C", "v", "Paragraph C: links to life satisfaction and health, with a caution about cause and effect."),
            q("g3-31", "Paragraph D", "ii", "Paragraph D: employers and universities value volunteering."),
            q("g3-32", "Paragraph E", "vii", "Paragraph E: training, supervision and recruitment challenges."),
            q("g3-33", "Paragraph F", "iv", "Paragraph F: micro-volunteering, and work it cannot replace."),
          ],
        },
        {
          type: "completion",
          instructions: "Complete the sentences below. Choose ONE WORD ONLY from the text for each answer.",
          wordLimit: 1,
          questions: [
            q("g3-34", "The most common reason for volunteering is to help others or support a ______.", ["cause"], "Paragraph B: 'to support a cause the person cares about'."),
            q("g3-35", "Volunteers who gain something themselves are more likely to keep ______.", ["volunteering"], "Paragraph B: 'more likely to keep volunteering'."),
            q("g3-36", "Among older adults, volunteering has been linked to better ______ health.", ["physical"], "Paragraph C: 'linked to better physical health'."),
            q("g3-37", "Charities find it harder to recruit people for regular, ______ roles.", ["long-term"], "Paragraph E: 'regular, long-term roles'."),
          ],
        },
        choose([
          mcq("g3-38", "What do researchers say about volunteering and happiness?", ["Volunteering definitely makes people happier.", "Happier people may be more likely to volunteer in the first place.", "Only young people benefit.", "There is no evidence of any link."], "B", "Paragraph C: 'healthier, happier people may simply be more likely to volunteer'."),
          mcq("g3-39", "Why do many employers value volunteering?", ["It shows experience when an applicant has little paid work history.", "It proves an applicant can manage a charity.", "It replaces formal qualifications.", "It is required by law."], "A", "Paragraph D: 'especially for applicants with little paid employment history'."),
          mcq("g3-40", "What is a criticism of micro-volunteering?", ["It is too expensive to organise.", "Some work depends on long-term relationships.", "It is only available offline.", "Volunteers do not enjoy it."], "B", "Paragraph F: some work 'depend[s] on long-term relationships that short tasks cannot replace'."),
        ]),
      ],
    },
  ],
};

export type IeltsReadingTest = {
  track: "academic" | "general";
  number: number;
  title: string;
  description: string;
  topics: string[];
  test: ExamTest;
};

export const ieltsReadingTests: IeltsReadingTest[] = [
  {
    track: "academic",
    number: 1,
    title: "IELTS Academic Reading Practice Test 1",
    description: "Full Academic Reading test: three passages on urban beekeeping, the afternoon slump and the right to repair, with 40 questions in 60 minutes.",
    topics: ["urban beekeeping", "sleep science", "right to repair"],
    test: academic1,
  },
  {
    track: "academic",
    number: 2,
    title: "IELTS Academic Reading Practice Test 2",
    description: "Full Academic Reading test: three passages on Arctic ice roads, the brain's navigation system and the four-day week, with 40 questions in 60 minutes.",
    topics: ["ice roads", "neuroscience of navigation", "four-day working week"],
    test: academic2,
  },
  {
    track: "general",
    number: 1,
    title: "IELTS General Training Reading Practice Test 1",
    description: "Full General Training Reading test: everyday notices, workplace policies and a longer article on the history of libraries, with 40 questions in 60 minutes.",
    topics: ["evening classes", "pool closure notice", "annual leave", "working from home", "public libraries"],
    test: general1,
  },
  {
    track: "general",
    number: 2,
    title: "IELTS General Training Reading Practice Test 2",
    description: "Full General Training Reading test: a bike-share FAQ, restaurant listings, hotel staff guides and a longer article on habits, with 40 questions in 60 minutes.",
    topics: ["bike share", "restaurants", "staff induction", "fire safety", "habits"],
    test: general2,
  },
  {
    track: "academic",
    number: 3,
    title: "IELTS Academic Reading Practice Test 3",
    description: "Full Academic Reading test: three passages on the return of night trains, the science of laughter and whether museums should return treasures, with 40 questions in 60 minutes.",
    topics: ["night trains", "science of laughter", "museum repatriation"],
    test: academic3,
  },
  {
    track: "general",
    number: 3,
    title: "IELTS General Training Reading Practice Test 3",
    description: "Full General Training Reading test: a ferry timetable, fitness centre listings, workplace expense and safety guides, and a longer article on volunteering, with 40 questions in 60 minutes.",
    topics: ["ferry timetable", "fitness centres", "expenses", "computer safety", "volunteering"],
    test: general3,
  },
];
