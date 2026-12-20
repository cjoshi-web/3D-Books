export default {
  id: 'ch-05',
  number: '05',
  title: 'વેરિઅન્સ રિપોર્ટિંગ મેટ્રિક્સ',
  subtitle: 'સમયમર્યાદા, ઇમેઇલ યાદી અને Excel ફોર્મેટ કેલ્ક્યુલેટર',
  leftPage: {
    kicker: 'પ્રકરણ 05 · તફાવતનો રિપોર્ટ',
    title: 'વેરિઅન્સ રિપોર્ટિંગ મેટ્રિક્સ & સમયમર્યાદા',
    lead: 'તમામ [[variance]] રિપોર્ટ <strong>મૂળ પ્રી-અલર્ટ ઇમેઇલનો Reply</strong> આપીને જ મોકલવા. તમામ સમયમર્યાદા વાસ્તવિક શિપમેન્ટ મળ્યા (actual receipt) થી ગણવામાં આવે છે.',
    blocks: [
      {
        type: 'hotspots',
        wide: true,
        image: './assets/images/gcc-network.jpg',
        alt: 'GCC લોજિસ્ટિક્સ નેટવર્ક — UAE DC, દરિયાઈ બંદર, એરપોર્ટ અને સ્ટોર રૂટ',
        points: [
          {
            x: 50,
            y: 44,
            title: 'UAE DC (Distribution Center)',
            body: 'UAE DC થી આવતા બધા વેરિઅન્સ (કાર્ટન અને SKU) 48 કલાકની અંદર DCCS-Jafza અને UAEDCDispatchTeam ને રિપોર્ટ કરો.'
          },
          {
            x: 21,
            y: 72,
            title: 'Seaport (દરિયાઈ બંદર)',
            body: 'કાર્ટન/પેકેજ વેરિઅન્સ તરત જ (Immediately) અને SKU વેરિઅન્સ 48 કલાકમાં OmanLogistics@apparelgroup.com પર મોકલો.'
          },
          {
            x: 78,
            y: 26,
            title: 'Airport (હવાઈ કાર્ગો)',
            body: 'એરપોર્ટ શિપમેન્ટમાં કાર્ટન/પેકેજ તફાવત તરત જ અને SKU તફાવત 48 કલાકમાં રિપોર્ટ કરો.'
          },
          {
            x: 76,
            y: 79,
            title: 'ઓફિસ કુરિયર & સ્ટોર્સ',
            body: 'ઓફિસથી ફોરવર્ડ થયેલા કુરિયરમાં પેકેજ તફાવત તરત જ અને આઇટમ તફાવત 48 કલાકમાં જણાવો.'
          }
        ]
      },
      {
        type: 'matrix',
        groups: [
          {
            label: 'UAE DC',
            rows: [
              {
                type: 'તમામ વેરિઅન્સ (Carton + SKU)',
                timeline: '48 કલાકમાં',
                is48: true,
                to: 'DCCS-Jafza@apparelgroup.com; UAEDCDispatchTeam@apparelgroup.com',
                cc: 'Brand WH Team, Brand Logistics, Brand Merchandisers, Inventory Team, Cluster, Area & Operations Managers, Oman Logistics'
              }
            ]
          },
          {
            label: 'Seaports / Airports',
            rows: [
              {
                type: 'Carton / Package-Level',
                timeline: 'તરત જ',
                is48: false,
                to: 'OmanLogistics@apparelgroup.com',
                cc: 'Brand Logistics, Brand Merchandisers, Inventory Team, Cluster, Area & Operations Managers'
              },
              {
                type: 'SKU-Level Variance',
                timeline: '48 કલાકમાં',
                is48: true,
                to: 'OmanLogistics@apparelgroup.com',
                cc: 'Brand Logistics, Brand Merchandisers, Inventory Team, Cluster, Area & Operations Managers'
              }
            ]
          },
          {
            label: 'Other GCC',
            rows: [
              {
                type: 'Carton-Level Variance',
                timeline: 'તરત જ',
                is48: false,
                to: 'OmanLogistics@apparelgroup.com',
                cc: 'Origin Store (overseas), Brand Logistics, Brand Merchandisers, Inventory Team, Cluster, Area & Operations Managers'
              },
              {
                type: 'SKU-Level Variance',
                timeline: '48 કલાકમાં',
                is48: true,
                to: 'OmanLogistics@apparelgroup.com',
                cc: 'Origin Store (overseas), Brand Logistics, Brand Merchandisers, Inventory Team, Cluster, Area & Operations Managers'
              }
            ]
          },
          {
            label: 'Office Courier',
            rows: [
              {
                type: 'Package-Level Discrepancy',
                timeline: 'તરત જ',
                is48: false,
                to: 'OmanLogistics@apparelgroup.com',
                cc: 'Brand Logistics, Brand Merchandisers, Inventory Team, Cluster, Area & Operations Managers'
              },
              {
                type: 'Item-Level Discrepancy',
                timeline: '48 કલાકમાં',
                is48: true,
                to: 'OmanLogistics@apparelgroup.com',
                cc: 'Brand Logistics, Brand Merchandisers, Inventory Team, Cluster, Area & Operations Managers'
              }
            ]
          }
        ]
      }
    ]
  },
  rightPage: {
    kicker: 'લાઇવ કેલ્ક્યુલેટર & Excel ફોર્મેટ',
    title: 'વેરિઅન્સ ગણતરી & પીઅર સ્ટોર ચકાસણી',
    lead: 'તમામ [[sku]] સ્તરના તફાવત નીચે દર્શાવેલા 10-કોલમ Excel ફોર્મેટમાં ફોટા/વીડિયો સાથે મોકલવા.',
    blocks: [
      {
        type: 'sliderCalc',
        mode: 'variance'
      },
      {
        type: 'heading',
        text: 'C. પીઅર સ્ટોર (Peer Store) સાથે ચકાસણી'
      },
      {
        type: 'list',
        items: [
          'SKU તફાવત રિપોર્ટ કરતા પહેલાં સંબંધિત પીઅર સ્ટોર સાથે માલની અદલાબદલી થઈ છે કે નહીં તે ચકાસો (ખાસ કરીને કસ્ટમ્સ તપાસ પછી).',
          '<strong>વિલંબ ન કરશો:</strong> પીઅર સ્ટોર ચકાસણીના કારણે રિપોર્ટિંગ સમયમર્યાદા ચૂકી ન જાય. ડાયરેક્ટ ઇમ્પોર્ટ, અન્ય GCC અને કુરિયરના કાર્ટન/પેકેજ તફાવત <strong>તરત જ</strong> જણાવો.',
          'બિનજરૂરી સ્ટોરના ઇમેઇલ ID દૂર કરો અને ટ્રેસેબિલિટી માટે અલગ ઇમેઇલ થ્રેડ બનાવવાનું ટાળો.'
        ]
      }
    ]
  }
};
