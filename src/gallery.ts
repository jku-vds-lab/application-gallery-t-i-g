export const sections = [
  {
    name: 'Usage Cases',
    items: [
      ['supp-fitbit', 'Fitbit Activity', 'Adaptive temporal granularity'],
      ['taxi-spans', 'NYC Taxi Trips', 'Time spans and daily cycles'],
      [
        'seattle-wettest-day',
        'Seattle’s Wettest Days',
        'Alignment to data-driven events',
      ],
      [
        'supp-unemployment',
        'U.S. Unemployment',
        'Brushing and linked temporal views',
      ],
      [
        'unemployment-2008',
        'Unemployment and the 2008 Crisis',
        'Alignment to a shared event',
      ],
      [
        'influenza-time-scales',
        'Influenza Across Time Scales',
        'Absolute, periodic and relative time',
      ],
    ],
  },
  {
    name: 'Additional Examples',
    items: [
      [
        'who-flu-period',
        'Influenza Seasons',
        'Periodic time and circular brushing',
      ],
      [
        'influenza-coordinates',
        'Influenza Time Coordinates',
        'Calendar dates, seasonal weeks and peak alignment',
      ],
      [
        'influenza-layouts',
        'Influenza Layouts',
        'Absolute and periodic time on a line and a circle',
      ],
      [
        'supp-seattle-weather',
        'Seattle Weather',
        'Semantic zoom and linked views',
      ],
      [
        'beijing-air',
        'Beijing Air Quality',
        'Calendar aggregation and recurring patterns',
      ],
      [
        'novelists',
        'Novelists and Their Masterpieces',
        'Lifespans and age-relative time',
      ],
      [
        'timeviz-lifelines2',
        'LifeLines2',
        'Event alignment and weekly aggregation',
      ],
      [
        'supp-solar-weather',
        'Solar Power and Weather',
        'Coordinated multi-view exploration',
      ],
      [
        'supp-nyc-taxi',
        'NYC Taxi Trip Duration',
        'Time intervals and semantic zoom',
      ],
      [
        'relative-alignment',
        'Event-Aligned Time Series',
        'Fixed and data-driven reference events',
      ],
      ['sunspots', 'Sunspot Activity', 'Zoom-dependent calendar aggregation'],
    ],
  },
] as const;

export const timelines = [
  [
    'b01-linear-chronological-unified',
    'Linear Timeline',
    'Overlaid unemployment rates',
  ],
  [
    'b02-linear-chronological-faceted',
    'Faceted Linear Timeline',
    'One timeline per industry',
  ],
  [
    'b03-linear-chronological-segmented',
    'Segmented Linear Timeline',
    'Weekly influenza cases by year',
  ],
  [
    'b04-linear-relative-faceted',
    'Relative Linear Timeline',
    'Flu seasons aligned to their peaks',
  ],
  [
    'b10-radial-chronological-unified',
    'Radial Timeline',
    'A decade in one revolution',
  ],
  [
    'b11-radial-chronological-faceted',
    'Faceted Radial Timeline',
    'One circle per industry',
  ],
  [
    'b12-radial-chronological-segmented',
    'Segmented Radial Timeline',
    'One circle per calendar year',
  ],
  [
    'b13-radial-relative-faceted',
    'Relative Radial Timeline',
    'Peak-aligned seasonal cycles',
  ],
  [
    'b16-grid-base10-chronological-segmented',
    'Base-10 Grid',
    'Atmospheric CO₂ by decade',
  ],
  [
    'b17-grid-calendar-chronological-segmented',
    'Calendar Grid',
    'Daily precipitation by week',
  ],
  [
    'b11-radial-chronological-faceted-rings',
    'Concentric Industry Rings',
    'One ring per industry',
  ],
  [
    'b12-radial-chronological-segmented-rings',
    'Concentric Yearly Rings',
    'One ring per year',
  ],
  [
    'b13-radial-relative-faceted-rings',
    'Peak-Aligned Rings',
    'Relative time in concentric rings',
  ],
] as const;

// Stem fields follow the Brehmer identifiers in the exported figures.
export function classify(id: string) {
  const [, representation, ...fields] = id.split('-');
  const scale = fields.includes('relative') ? 'relative' : 'chronological';
  const layout = fields[fields.indexOf(scale) + 1];
  return { representation, scale, layout };
}
