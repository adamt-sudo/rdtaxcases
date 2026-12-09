// Swanson Reed's country sites, copied exactly (countries, order and links) from https://invention.cafe/sponsors/swanson-reed
// on 2026-12-08. Do not add or edit entries by hand: change them only when that list changes. 69 sites.

export interface SwansonReedSite {
  country: string;
  flag: string;
  href: string;
}

export const swansonReedRegions: { name: string; sites: SwansonReedSite[] }[] = [
  {
    name: "The Americas",
    sites: [
      { country: "Argentina", flag: "🇦🇷", href: "https://swansonreed.ar/" },
      { country: "Brazil", flag: "🇧🇷", href: "https://swansonreed.com.br/" },
      { country: "Canada", flag: "🇨🇦", href: "https://swansonreed.ca/" },
      { country: "Chile", flag: "🇨🇱", href: "https://swansonreed.cl/" },
      { country: "Colombia", flag: "🇨🇴", href: "https://swansonreed.co/" },
      { country: "Costa Rica", flag: "🇨🇷", href: "https://swansonreed.org/cr" },
      { country: "Curaçao", flag: "🇨🇼", href: "https://swansonreed.org/cw" },
      { country: "Ecuador", flag: "🇪🇨", href: "https://swansonreed.ec/" },
      { country: "Mexico", flag: "🇲🇽", href: "https://swansonreed.com.mx/" },
      { country: "Peru", flag: "🇵🇪", href: "https://swansonreed.pe/" },
      { country: "Uruguay", flag: "🇺🇾", href: "https://swansonreed.uy/" },
      { country: "United States", flag: "🇺🇸", href: "https://swansonreed.com/" },
    ],
  },
  {
    name: "Europe",
    sites: [
      { country: "Albania", flag: "🇦🇱", href: "https://swansonreed.al/" },
      { country: "Austria", flag: "🇦🇹", href: "https://swansonreed.at/" },
      { country: "Belgium", flag: "🇧🇪", href: "https://swansonreed.be/" },
      { country: "Bosnia and Herzegovina", flag: "🇧🇦", href: "https://swansonreed.ba/" },
      { country: "Bulgaria", flag: "🇧🇬", href: "https://swansonreed.org/bg" },
      { country: "Croatia", flag: "🇭🇷", href: "https://swansonreed.org/hr" },
      { country: "Cyprus", flag: "🇨🇾", href: "https://swansonreed.org/cy" },
      { country: "Czech Republic", flag: "🇨🇿", href: "https://swansonreed.cz/" },
      { country: "Denmark", flag: "🇩🇰", href: "https://swansonreed.dk/" },
      { country: "Estonia", flag: "🇪🇪", href: "https://swansonreed.ee/" },
      { country: "Finland", flag: "🇫🇮", href: "https://swansonreed.fi/" },
      { country: "France", flag: "🇫🇷", href: "https://swansonreed.fr/" },
      { country: "Germany", flag: "🇩🇪", href: "https://swansonreed.de/" },
      { country: "Gibraltar", flag: "🇬🇮", href: "https://swansonreed.org/gi" },
      { country: "Greece", flag: "🇬🇷", href: "https://swansonreed.gr/" },
      { country: "Hungary", flag: "🇭🇺", href: "https://swansonreed.hu/" },
      { country: "Iceland", flag: "🇮🇸", href: "https://swansonreed.is/" },
      { country: "Ireland", flag: "🇮🇪", href: "https://swansonreed.ie/" },
      { country: "Italy", flag: "🇮🇹", href: "https://swansonreed.it/" },
      { country: "Latvia", flag: "🇱🇻", href: "https://swansonreed.lv/" },
      { country: "Lithuania", flag: "🇱🇹", href: "https://swansonreed.lt/" },
      { country: "Luxembourg", flag: "🇱🇺", href: "https://swansonreed.lu/" },
      { country: "Malta", flag: "🇲🇹", href: "https://swansonreed.mt/" },
      { country: "Montenegro", flag: "🇲🇪", href: "https://swansonreed.me/" },
      { country: "Netherlands", flag: "🇳🇱", href: "https://swansonreed.nl/" },
      { country: "North Macedonia", flag: "🇲🇰", href: "https://swansonreed.mk/" },
      { country: "Norway", flag: "🇳🇴", href: "https://swansonreed.no/" },
      { country: "Poland", flag: "🇵🇱", href: "https://swansonreed.pl/" },
      { country: "Portugal", flag: "🇵🇹", href: "https://swansonreed.pt/" },
      { country: "Romania", flag: "🇷🇴", href: "https://swansonreed.ro/" },
      { country: "Serbia", flag: "🇷🇸", href: "https://swansonreed.rs/" },
      { country: "Slovakia", flag: "🇸🇰", href: "https://swansonreed.sk/" },
      { country: "Slovenia", flag: "🇸🇮", href: "https://swansonreed.si/" },
      { country: "Spain", flag: "🇪🇸", href: "https://swansonreed.es/" },
      { country: "Sweden", flag: "🇸🇪", href: "https://swansonreed.se/" },
      { country: "Switzerland", flag: "🇨🇭", href: "https://swansonreed.ch/" },
      { country: "Turkey", flag: "🇹🇷", href: "https://swansonreed.tr/" },
      { country: "Ukraine", flag: "🇺🇦", href: "https://swansonreed.org/ua" },
      { country: "United Kingdom", flag: "🇬🇧", href: "https://swansonreed.co.uk/" },
    ],
  },
  {
    name: "Asia",
    sites: [
      { country: "China", flag: "🇨🇳", href: "https://swansonreed.cn/" },
      { country: "Hong Kong", flag: "🇭🇰", href: "https://swansonreed.hk/" },
      { country: "India", flag: "🇮🇳", href: "https://swansonreed.in/" },
      { country: "Indonesia", flag: "🇮🇩", href: "https://swansonreed.id/" },
      { country: "Israel", flag: "🇮🇱", href: "https://swansonreed.co.il/" },
      { country: "Japan", flag: "🇯🇵", href: "https://swansonreed.jp/" },
      { country: "Malaysia", flag: "🇲🇾", href: "https://swansonreed.com.my/" },
      { country: "Philippines", flag: "🇵🇭", href: "https://swansonreed.ph/" },
      { country: "Russia", flag: "🇷🇺", href: "https://swansonreed.org/ru" },
      { country: "Singapore", flag: "🇸🇬", href: "https://swansonreed.com.sg/" },
      { country: "South Korea", flag: "🇰🇷", href: "https://swansonreed.co.kr/" },
      { country: "Taiwan", flag: "🇹🇼", href: "https://swansonreed.tw/" },
      { country: "Thailand", flag: "🇹🇭", href: "https://swansonreed.org/th" },
      { country: "Vietnam", flag: "🇻🇳", href: "https://swansonreed.org/vn" },
    ],
  },
  {
    name: "Africa",
    sites: [
      { country: "South Africa", flag: "🇿🇦", href: "https://swansonreed.co.za/" },
      { country: "Tunisia", flag: "🇹🇳", href: "https://swansonreed.org/tn" },
    ],
  },
  {
    name: "Oceania",
    sites: [
      { country: "Australia", flag: "🇦🇺", href: "https://swansonreed.com.au/" },
      { country: "New Zealand", flag: "🇳🇿", href: "https://swansonreed.co.nz/" },
    ],
  },
];
