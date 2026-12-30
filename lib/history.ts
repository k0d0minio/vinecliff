// Historical research for the Vine Cliff estate history page.
//
// Every claim in the narrative comes from the Vine Cliff History Project
// documents listed below, which Jeff Adams and the project team shared. The
// prose in app/history/* references them by id via the <Cite> component so the
// page can footnote its history. Draft for the owner and the historian to
// approve.

export type Source = {
  id: number;
  /** Title / author / publication, formatted for a footnote line. */
  citation: string;
  /** Only a source that is public online has a link. */
  url?: string;
  /** What kind of document it is. */
  kind: "Presentation" | "Chronology" | "Local history" | "Database" | "Meeting notes";
};

export const sources: Source[] = [
  {
    id: 1,
    citation:
      "Adams, Jeff, and Catherine Oag-Miller. “The Brotherhood of the New Life at Brocton and Portland, NY.” Presentation text, revised 16 May 2023, for the Chautauqua County History Lecture Series (18 May 2023, Fredonia Opera House). Vine Cliff History Project.",
    kind: "Presentation",
  },
  {
    id: 2,
    citation:
      "McAllister, Catherine. “Chronology of the Brotherhood of the New Life at Brocton.” Last revised 17 October 2011. Vine Cliff History Project.",
    kind: "Chronology",
  },
  {
    id: 3,
    citation:
      "“History of Portland, NY,” from History of Chautauqua County, New York and Its People (American Historical Society, 1921), with the note on the Harris Community burial site. Vine Cliff History Project.",
    kind: "Local history",
  },
  {
    id: 4,
    citation:
      "“Historic Structures of Chautauqua County” database, with its reference to Vine Cliff. Vine Cliff History Project.",
    url: "http://app.chautauquacounty.com/hist_struct/chsdb.html",
    kind: "Database",
  },
  {
    id: 5,
    citation: "The Vine Cliff History Project: Notes of Team Meeting, 26 June 2021. Vine Cliff History Project.",
    kind: "Meeting notes",
  },
  {
    id: 6,
    citation: "The Vine Cliff History Project: Notes of Team Meeting, 24 July 2021. Vine Cliff History Project.",
    kind: "Meeting notes",
  },
  {
    id: 7,
    citation: "The Vine Cliff History Project: Notes of Team Meeting, 21 August 2021. Vine Cliff History Project.",
    kind: "Meeting notes",
  },
  {
    id: 8,
    citation: "The Vine Cliff History Project: Notes of Team Meeting, 14 September 2021. Vine Cliff History Project.",
    kind: "Meeting notes",
  },
  {
    id: 9,
    citation: "The Vine Cliff History Project: Notes of Team Meeting, 15 October 2021. Vine Cliff History Project.",
    kind: "Meeting notes",
  },
  {
    id: 10,
    citation: "The Vine Cliff History Project: Notes of Team Meeting, 20 November 2021. Vine Cliff History Project.",
    kind: "Meeting notes",
  },
];

export type TimelineEvent = {
  year: string;
  title: string;
  body: string;
  /** Source ids that back this entry. */
  cites: number[];
};

export const timeline: TimelineEvent[] = [
  {
    year: "1823",
    title: "Thomas Lake Harris is born",
    body:
      "Harris is born in Fenny Stratford, Buckinghamshire, England, to poor Calvinistic Baptist parents. The family moves to the United States when he is about five and settles in Utica, New York.",
    cites: [1, 2],
  },
  {
    year: "1850",
    title: "A vision and a poem",
    body:
      "Once a Universalist minister ordained in New York City in 1846, Harris has a vision of an angel handing him a book of knowledge in March 1850. It prompts a 6,000-line poem. Over the next years his dictated poems, such as An Epic of the Starry Heaven (26 hours and 16 minutes in 1853), are understood as divinely inspired messages.",
    cites: [1, 2],
  },
  {
    year: "1861",
    title: "The Brotherhood begins",
    body:
      "Harris leaves England in late spring and sets up the Brotherhood of the New Life on a small hill farm near Wassaic, Dutchess County, New York, with about 12 members. Large gifts, notably from Jane Lee Waring, fund it.",
    cites: [1, 2],
  },
  {
    year: "1863",
    title: "Amenia",
    body:
      "The community moves four miles north to Amenia, where it buys a mill and founds the First National Bank of Amenia. It now has about 35 members.",
    cites: [1, 2],
  },
  {
    year: "1865",
    title: "The Satsuma students set out",
    body:
      "On 17 April 1865, under secret orders of the prince of Satsuma, 15 young students from Kagoshima leave Japan with 4 tutors to study in Britain. Kanaye Nagasawa, the youngest, is about 13 and attends school in Aberdeen. Laurence Oliphant is elected to Parliament the same year.",
    cites: [1, 2],
  },
  {
    year: "1867",
    title: "The move to Brocton",
    body:
      "James Requa scouts Brocton, and Lady Oliphant’s money buys farms there. The Brocton chronology records Harris’s first purchase on 16 September 1867. Hiram Addison Burton’s diary records Harris’s first visit to the Burton farm on 30 October, and Harris later renames the house Vine Cliff. Oliphant resigns his seat in Parliament and arrives to work in the fields.",
    cites: [1, 2, 6],
  },
  {
    year: "1868",
    title: "Nineteen farms and a school",
    body:
      "On 1 April Harris’s ledger lists 19 farms and homes bought and 2 properties leased, a restaurant and a railroad depot. The Brotherhood suggests renaming the village Salem-on-Erie, and on 15 April the citizens of Brocton vote to keep their name. Harris’s school for the Japanese students, who work half a day and study half a day, has begun at Brocton. James Requa dies.",
    cites: [1, 2],
  },
  {
    year: "1869",
    title: "Greenhouses and a barn chapel",
    body:
      "The community has two greenhouses, and the barn is remodelled with a chapel in the upper loft and a gymnasium below. A Council of Solidarity of eighteen members is given executive powers. There is a community band, dancing, hymns, singing lessons and evening lectures on natural history and geography.",
    cites: [1, 2],
  },
  {
    year: "1870",
    title: "The stone wine cellar",
    body:
      "Dr. John S. Hyde oversees an arched stone wine cellar, 20 feet wide and 100 feet long, with a two-storey building above. The Fredonia Censor reports it complete in November 1870, with about 15,000 gallons of wine expected. The census counts 58 people in 13 dwellings. Nagasawa spends a semester at Cornell, and Harris directs Oliphant back to the world.",
    cites: [1, 2],
  },
  {
    year: "1871",
    title: "Nagasawa’s diary",
    body:
      "Nagasawa’s diary of early 1871 becomes one of the most valuable records of daily life at Brocton. It records the hay press, the draining project, visitors and members sent away, and the death of James Fowler, who is buried on the community’s land. A copy of its first four months was found by the team at the Reed Library in 2021.",
    cites: [1, 2, 8],
  },
  {
    year: "1873",
    title: "Sixty-five to seventy members",
    body:
      "H. C. Taylor’s Historical Sketches of the Town of Portland counts sixty-five to seventy members, a wine cellar holding 65,000 gallons, 15,000 to 20,000 gallons of wine made, and a hotel, a restaurant and a steam grist mill. On 30 July the Fredonia Cornet Band is welcomed to the community.",
    cites: [1, 2],
  },
  {
    year: "1875",
    title: "West to California",
    body:
      "Harris goes to Santa Rosa, California with Mrs. Requa and her son, Nagasawa and Osui Arai. He buys 400 acres, later enlarged to 1,700, and names the new colony Fountaingrove. The Brocton grape crop is very poor this year, and a newspaper says Harris left because of the severity of the Brocton winters.",
    cites: [1, 2],
  },
  {
    year: "1876",
    title: "The wine is sold",
    body:
      "On 1 March Ryckman, Day & Co. buy the Harris Community’s stock of wines and fixtures, including 22,000 gallons of wine. In October the community’s own press prints its first publication, The Lord, the Two-in-One and Hymns of the Two-in-One.",
    cites: [1, 2],
  },
  {
    year: "1881",
    title: "The break with Oliphant",
    body:
      "Oliphant, who has brought his ailing mother to Fountaingrove, is enraged when Harris will not heal her and he sees a ring that was hers on a member’s hand. After a lawsuit, Harris signs a deed on 14 December 1881 transferring about 1,047 acres of the Brocton land to Ernest Buckner as repayment of Oliphant’s investment.",
    cites: [1, 2],
  },
  {
    year: "1882",
    title: "A last visit",
    body:
      "Harris returns to settle his affairs in early 1882, but the community is almost inactive and refuses to meet him. Ernest Buckner meets him outside at Vine Cliff. That year newspapers report fifty families of Russian Jews settled at Brocton on land the Oliphants still owned. The team has so far found no record of Jewish families living there.",
    cites: [1, 2, 8, 10],
  },
  {
    year: "1884",
    title: "Vine Cliff is sold",
    body:
      "The Fredonia Censor reports on 19 March 1884 that a buyer from Buffalo named Wenborn has bought Vine Cliff, Harris’s beautiful home, and plans to renovate it and build a new barn. The paper calls the failure of the Brocton community “complete and absolute.” The 1921 county history dates the disruption of the community to 1883.",
    cites: [1, 2, 3],
  },
  {
    year: "1906",
    title: "Harris dies",
    body:
      "Thomas Lake Harris dies on 23 March 1906. Edwin Markham conducts a simple service at his home on 25 March, and Harris is cremated after the funeral on 26 March.",
    cites: [2],
  },
  {
    year: "1932",
    title: "The end of Fountaingrove",
    body:
      "Nagasawa, who became leader of what remained of the Brotherhood in 1892, dies. His Japanese relatives and heirs are given Fountaingrove, whose winery had grown into one of the biggest and best in its region and whose operation lasted until 1932.",
    cites: [1, 2],
  },
  {
    year: "2021",
    title: "The History Project begins",
    body:
      "On 26 June 2021 the present owner, Billy Carlson, brings together local historians for the first meeting of the Vine Cliff History Project, with Jeff Adams as project manager. Over six meetings the team shares diaries, maps, deeds and newspaper articles. On 20 November it visits the BONL wine cellar.",
    cites: [5, 6, 7, 8, 9, 10],
  },
  {
    year: "2023",
    title: "A lecture in Fredonia",
    body:
      "On 18 May 2023 Jeff Adams and Catherine Oag-Miller present the project’s findings at the Chautauqua County History Lecture Series, held at the 1891 Fredonia Opera House.",
    cites: [1],
  },
];

export type Figure = {
  id: string;
  name: string;
  life: string;
  role: string;
  image: string;
  alt: string;
  /** Each paragraph may end with citation ids appended by the component. */
  paragraphs: { text: string; cites: number[] }[];
};

export const figures: Figure[] = [
  {
    id: "harris",
    name: "Thomas Lake Harris",
    life: "1823 – 1906",
    role: "Founder & prophet",
    image: "/img/history/harris.jpg",
    alt: "Portrait photograph of Thomas Lake Harris, founder of the Brotherhood of the New Life",
    paragraphs: [
      {
        text:
          "Born in Buckinghamshire and raised in Utica, Harris rejected his Calvinistic Baptist upbringing for the Universalist faith. He was ordained in 1846 and became involved in Spiritualism. After a vision in 1850 and a failed communal venture at Mountain Cove, he lectured in England and Scotland, where he developed the vision of the Brotherhood of the New Life, a plan for universal spiritual regeneration.",
        cites: [1, 2],
      },
      {
        text:
          "He taught that he was the conduit between the higher realms and the earthly plane, and that “open breathing,” or “divine respiration,” purified the spirit. He taught of a divine Two-in-One, and of a spiritual counterpart for each person. Members gave their work to the community’s “Use,” lived celibate lives and handed the management of their wealth to him.",
        cites: [1],
      },
      {
        text:
          "He was also, in the words of historian John Slater, a gifted marketer, successful entrepreneur and property developer. Of the fourteen years of the Brocton community, Harris was there for only about six. He moved to California in 1875 and died in 1906.",
        cites: [1, 2, 8],
      },
    ],
  },
  {
    id: "oliphant",
    name: "Laurence Oliphant",
    life: "died 1888",
    role: "Patron & disciple",
    image: "/img/history/oliphant.jpg",
    alt: "Portrait photograph of Laurence Oliphant, writer, diplomat and Member of Parliament",
    paragraphs: [
      {
        text:
          "The son of Sir Anthony Oliphant, Chief Justice of Ceylon, Oliphant had travelled widely through the Far East and Russia and served as Lord Elgin’s secretary on an expedition to China and Japan. In 1861 he was appointed first secretary to the British legation in Japan, and in 1865 he was elected to Parliament. He was also a popular writer and newspaper correspondent.",
        cites: [1],
      },
      {
        text:
          "After a trip to Amenia in 1865, when his mother, Lady Oliphant, joined the Brotherhood, he resigned his seat in 1867 and lived in a shed doing fieldwork. He sold fresh fruit on the stopped trains, taught at the school for Japanese students and sent most of his later pay to Harris. In 1870 Harris directed him back into the world, and he reported for the London Times on the Franco-Prussian war.",
        cites: [1, 2],
      },
      {
        text:
          "In 1881 he broke with Harris and, through a lawsuit, won back more than 1,000 acres of the Brocton land. In 1882 the Oliphants paid for a group of Russian Jewish refugees to be settled there. He lived in Haifa from 1881 and died in 1888. Of the fourteen years of the Brocton community, he was present for about four.",
        cites: [1, 2],
      },
    ],
  },
  {
    id: "nagasawa",
    name: "Kanaye Nagasawa",
    life: "died 1932",
    role: "Vintner from Satsuma",
    image: "/img/history/nagasawa.png",
    alt: "Portrait photograph of Kanaye Nagasawa, the Satsuma-born winemaker of Fountaingrove",
    paragraphs: [
      {
        text:
          "The youngest of the fifteen Satsuma students, Nagasawa was about 13 when he went to school in Aberdeen. The students met Oliphant in London, and by late 1867 a number of Japanese students were living at Brocton. Others who passed through include Arinori Mori, later Japan’s first Minister of Education, and Junzo Matsumura, later a Vice Admiral of the Imperial Navy.",
        cites: [1, 2],
      },
      {
        text:
          "A favorite of Harris, Nagasawa became his scribe and travelling secretary, and worked with Dr. John Hyde in the grapes and wine. He attended Cornell for one semester in 1870. When the Japanese government withdrew support from its overseas students, he and Osui Arai chose to stay with Harris. His diary of early 1871 is one of the most valuable sources on daily life at Brocton.",
        cites: [1, 2],
      },
      {
        text:
          "He followed Harris to California in 1875, and at Fountaingrove the vineyards and winery grew into one of the region’s biggest and best. In 1892 he became leader of what remained of the Brotherhood. He died in 1932. Team members Joan Dean and Cate McAllister have found and shared transcribed copies of his diary, and Jeff Adams obtained his biography for the team.",
        cites: [1, 2, 8, 9],
      },
    ],
  },
];
