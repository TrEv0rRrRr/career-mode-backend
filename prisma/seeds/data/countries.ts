import { Confederation } from '@prisma/client';

export const countries = [
  // UEFA 11
  { name: 'Spain', code: 'ES', confederation: Confederation.UEFA },
  { name: 'England', code: 'ENG', confederation: Confederation.UEFA },
  { name: 'Italy', code: 'IT', confederation: Confederation.UEFA },
  { name: 'France', code: 'FR', confederation: Confederation.UEFA },
  { name: 'Germany', code: 'DE', confederation: Confederation.UEFA },
  { name: 'Portugal', code: 'PT', confederation: Confederation.UEFA },
  { name: 'Netherlands', code: 'NL', confederation: Confederation.UEFA },
  { name: 'Belgium', code: 'BE', confederation: Confederation.UEFA },
  { name: 'Croatia', code: 'HR', confederation: Confederation.UEFA },
  { name: 'Switzerland', code: 'CH', confederation: Confederation.UEFA },
  { name: 'Denmark', code: 'DK', confederation: Confederation.UEFA },

  // CONMEBOL 8
  { name: 'Argentina', code: 'AR', confederation: Confederation.CONMEBOL },
  { name: 'Brazil', code: 'BR', confederation: Confederation.CONMEBOL },
  { name: 'Uruguay', code: 'UY', confederation: Confederation.CONMEBOL },
  { name: 'Colombia', code: 'CO', confederation: Confederation.CONMEBOL },
  { name: 'Chile', code: 'CL', confederation: Confederation.CONMEBOL },
  { name: 'Peru', code: 'PE', confederation: Confederation.CONMEBOL },
  { name: 'Paraguay', code: 'PY', confederation: Confederation.CONMEBOL },
  { name: 'Ecuador', code: 'EC', confederation: Confederation.CONMEBOL },

  // AFC 4
  { name: 'Japan', code: 'JP', confederation: Confederation.AFC },
  { name: 'South Korea', code: 'KR', confederation: Confederation.AFC },
  { name: 'Australia', code: 'AU', confederation: Confederation.AFC },
  { name: 'Iran', code: 'IR', confederation: Confederation.AFC },

  // CAF 4
  { name: 'Morocco', code: 'MA', confederation: Confederation.CAF },
  { name: 'Senegal', code: 'SN', confederation: Confederation.CAF },
  { name: 'Egypt', code: 'EG', confederation: Confederation.CAF },
  { name: 'Nigeria', code: 'NG', confederation: Confederation.CAF },

  // CONCACAF 3
  { name: 'United States', code: 'US', confederation: Confederation.CONCACAF },
  { name: 'Mexico', code: 'MX', confederation: Confederation.CONCACAF },
  { name: 'Canada', code: 'CA', confederation: Confederation.CONCACAF },

  // OFC 1
  { name: 'New Zealand', code: 'NZ', confederation: Confederation.OFC },

  // Additional countries
  { name: 'Poland', code: 'PL', confederation: Confederation.UEFA },
  { name: 'Sweden', code: 'SE', confederation: Confederation.UEFA },
  { name: 'Romania', code: 'RO', confederation: Confederation.UEFA },
  { name: 'Mali', code: 'ML', confederation: Confederation.CAF },
];
