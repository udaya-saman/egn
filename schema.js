// Bilingual labels share stable English identifiers in stored records and exports.
export const sections = {
  dashboard: ["layout-dashboard", "Field desk|රාජකාරි වැඩබිම"],
  requests: [
    "clipboard-list",
    "Service requests|සේවා ඉල්ලීම්",
    "Intake, field visits and referrals|ඉල්ලීම්, ක්ෂේත්‍ර චාරිකා සහ යොමු කිරීම්",
    "sage",
  ],
  statistics: [
    "chart-no-axes-column-increasing",
    "Division statistics|වසමේ සංඛ්‍යාලේඛන",
    "Population, land and social services|ජනගහනය, ඉඩම් සහ සමාජ සේවා",
    "sage",
  ],
  institutions: [
    "landmark",
    "Institutions|ආයතනික තොරතුරු",
    "Secretariat and divisional services|ලේකම් කාර්යාලය සහ ප්‍රාදේශීය සේවා",
    "sand",
  ],
  contacts: [
    "contact-round",
    "Contact directory|ඇමතුම් නාමාවලිය",
    "Officers and important numbers|නිලධාරීන් සහ වැදගත් අංක",
    "blue",
  ],
  tasks: [
    "list-checks",
    "Task planner|කාර්ය සැලසුම",
    "Field visits, reminders and follow-ups|ක්ෂේත්‍ර චාරිකා, මතක් කිරීම් සහ පසු විපරම්",
    "peach",
  ],
  documents: [
    "files",
    "Circulars & forms|චක්‍රලේඛ සහ පෝරම",
    "Your offline document library|නොබැඳි ලේඛන පුස්තකාලය",
    "lilac",
  ],
  registry: [
    "book-open",
    "Electoral register|ඡන්ද නාම ලේඛනය",
    "Search and update electoral records|ඡන්ද හිමි වාර්තා සොයන්න හා යාවත්කාලීන කරන්න",
    "aqua",
  ],
  settings: ["settings", "Settings|සැකසුම්"],
  help: ["circle-help", "Help & about|උදවු සහ විස්තර"],
};
export const statGroups = {
  human: [
    "Human information|මානව තොරතුරු",
    {
      "Families|පවුල්": ["Family count|පවුල් ගණන"],
      "Population by age|වයස අනුව ජනගහනය": [
        "Male 0–18|පුරුෂ 0–18",
        "Male 19–59|පුරුෂ 19–59",
        "Male 60+|පුරුෂ 60+",
        "Female 0–18|ස්ත්‍රී 0–18",
        "Female 19–59|ස්ත්‍රී 19–59",
        "Female 60+|ස්ත්‍රී 60+",
      ],
      "Ethnicity|ජන වර්ගය": [
        "Sinhalese|සිංහල",
        "Tamil|දමිළ",
        "Muslim|මුස්ලිම්",
        "Other ethnicity|වෙනත් ජන වර්ග",
      ],
      "Religion|ආගම": [
        "Buddhist|බෞද්ධ",
        "Hindu|හින්දු",
        "Islam|ඉස්ලාම්",
        "Christian|ක්‍රිස්තියානි",
        "Other religion|වෙනත් ආගම්",
      ],
      "Housing|නිවාස": [
        "Permanent homes|ස්ථිර නිවාස",
        "Semi-permanent homes|අර්ධ ස්ථිර නිවාස",
        "Temporary homes|තාවකාලික නිවාස",
        "Homeless|නිවාස නොමැති",
      ],
      "Employment|රැකියා": [
        "Government employees|රාජ්‍ය සේවකයින්",
        "Private sector employees|පෞද්ගලික සේවකයින්",
        "Semi-government employees|අර්ධ රාජ්‍ය සේවකයින්",
        "Unemployed|රැකියා විරහිත පුද්ගලයන්",
      ],
    },
  ],
  land: [
    "Land information|ඉඩම් තොරතුරු",
    {
      "Basic land information|මූලික ඉඩම් තොරතුරු": [
        "Total area (acres)|මුළු භූමි ප්‍රමාණය (අක්කර)",
        "Government land (acres)|රජයේ ඉඩම් (අක්කර)",
        "Permit plots|බලපත්‍ර ඉඩම් කට්ටි",
        "Registered plots|ඉඩම් සන්.ආ.ප. කට්ටි",
        "Commercial permit plots|බදු හා වාණිජ බලපත්‍ර කට්ටි",
        "Swarnabhumi plots|ස්වර්ණභූමි",
        "Jayabhumi plots|ජයභූමි",
        "Ranabima plots|රණබිම",
        "Other plots|වෙනත් ඉඩම්",
        "Sacred lands|ආගමික හා පූජාභූමි ඉඩම්",
        "Private lands|පෞද්ගලික ඉඩම්",
        "Unauthorized holdings|අනවසර භුක්තිය දරණ ඉඩම්",
      ],
      "Cultivated land|වගා කර ඇති ඉඩම්": [
        "Highland (acres)|ගොඩ ඉඩම් (අක්කර)",
        "Paddy (acres)|කුඹුරු (අක්කර)",
        "Chena (acres)|හේන් (අක්කර)",
        "Tea (acres)|තේ (අක්කර)",
        "Coconut (acres)|පොල් (අක්කර)",
        "Rubber (acres)|රබර් (අක්කර)",
        "Other crops (acres)|වෙනත් බෝග (අක්කර)",
      ],
    },
  ],
  social: [
    "Social services|සමාජ සේවා",
    {
      "Welfare recipients|දීමනාලාභීන්": [
        "Aswesuma families|අස්වැසුමලාභී පවුල්",
        "Samurdhi families|සමෘද්ධිලාභී පවුල්",
        "Public assistance recipients|මහජනාධාරලාභීන්",
        "Disability allowance recipients|ආබාධිත දීමනාලාභීන්",
        "Elder allowance recipients|වැඩිහිටි දීමනාලාභීන්",
        "Kidney allowance recipients|වකුගඩු දීමනාලාභීන්",
      ],
      "Medical and disability information|සෞඛ්‍ය හා ආබාධිත තොරතුරු": [
        "Thalassemia, cancer and other conditions|තැලසීමියා, පිළිකා හා වෙනත්",
        "Fully disabled|පූර්ණ ආබාධිත",
        "Visually impaired|දෘශ්‍යාබාධිත",
        "Hearing impaired|ශ්‍රවණාබාධිත",
        "Mental health patients|මානසික රෝගීන්",
      ],
    },
  ],
};
export const subsidies = [
  "Aswesuma|අස්වැසුම",
  "Samurdhi|සමෘද්ධි",
  "Public assistance|මහජනාධාර",
  "Disability allowance|ආබාධිත දීමනා",
  "Elder allowance|වැඩිහිටි දීමනා",
  "Kidney allowance|වකුගඩු දීමනා",
];
export const categories = [
  "Administrative officer|පරිපාලන නිලධාරී",
  "Grama Niladhari|ග්‍රාම නිලධාරී",
  "Samurdhi officer|සමෘද්ධි නිලධාරී",
  "Economic development officer|ආර්ථික සංවර්ධන නිලධාරී",
  "Registrar|රෙජිස්ට්‍රාර්",
];
export const instTypes = [
  "Secretariat profile|ලේකම් කාර්යාල විස්තර",
  "Civil registrations|සිවිල් ලියාපදිංචි කිරීම්",
  "Vacancies|පුරප්පාඩු",
  "Divisional responsibilities|කොට්ඨාසවල කාර්යභාරය",
];
export const statuses = [
  "Pending|ඉතිරිව ඇත",
  "In progress|සිදු කෙරෙමින් පවතී",
  "Completed|සම්පූර්ණයි",
];
export const priorities = ["Normal|සාමාන්‍ය", "High|ඉහළ", "Low|අඩු"];
export const docTypes = ["Circular|චක්‍රලේඛ", "Form|පෝරම", "Other|වෙනත්"];
export const profileFields = [
  ["division", "GN division|ග්‍රාම නිලධාරී වසම", "required"],
  ["number", "GN division number|වසමේ අංකය", "required"],
  ["province", "Province|පළාත", "required"],
  ["district", "District|දිස්ත්‍රික්කය", "required"],
  [
    "secretariat",
    "Divisional secretariat|ප්‍රාදේශීය ලේකම් කොට්ඨාසය",
    "required",
  ],
  ["officer", "Officer name|නිලධාරියාගේ නම", "required"],
  ["phone", "Phone number|දුරකථන අංකය", "tel"],
  ["actingDivision", "Acting division|වැඩ බලන වසම"],
  ["actingOfficer", "Acting officer|වැඩ බලන නිලධාරියා"],
  ["actingPhone", "Acting phone|වැඩ බලන දුරකථන අංකය", "tel"],
];
export const collections = [
  "profile",
  "stats",
  "people",
  "contacts",
  "tasks",
  "requests",
  "documents",
  "institutions",
  "registry",
];
export const storageName = (k) => (k === "documents" ? "docs" : k);
export const labels = {
  profile: "Division profile|වසම් පැතිකඩ",
  stats: sections.statistics[1],
  people: "Resident register|පදිංචිකරුවන්ගේ ලේඛනය",
  contacts: sections.contacts[1],
  tasks: sections.tasks[1],
  requests: sections.requests[1],
  documents: sections.documents[1],
  institutions: sections.institutions[1],
  registry: sections.registry[1],
};
