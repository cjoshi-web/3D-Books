export default {
  id: 'ch-08',
  number: '08',
  title: 'અનડિલિવર્ડ & પેન્ડિંગ ટ્રાન્સફર',
  subtitle: 'ટ્રેકિંગ, 2 દિવસનો નિયમ અને એસ્કેલેશન ઇમેઇલ ડ્રાફ્ટ',
  leftPage: {
    kicker: 'પ્રકરણ 08 · ટ્રેકિંગ અને રિકન્સિલિયેશન',
    title: 'અનડિલિવર્ડ શિપમેન્ટ & પેન્ડિંગ ટ્રાન્સફર',
    lead: 'માલ ડ્રાઇવર લઈ જાય એટલે કામ પૂરું નથી થતું — ડિલિવરી કન્ફર્મેશન અને સિસ્ટમ ક્લોઝર સુધી દેખરેખ રાખવી જરૂરી છે.',
    blocks: [
      {
        type: 'heading',
        text: 'A. કલેક્ટ થયેલું પણ ડિલિવર ન થયેલું શિપમેન્ટ'
      },
      {
        type: 'list',
        items: [
          'Originating Store એ ડિલિવરી કન્ફર્મેશન ન મળે ત્યાં સુધી શિપમેન્ટ ટ્રેક કરવું.',
          'સમયસર ડિલિવરી ન થાય તો ડિલિવરી ટીમ પાસે ફોલો-અપ કરો (નવો સમય Pre-alert દ્વારા જણાવાશે).',
          'નક્કી કરેલા શેડ્યૂલથી વિલંબ થાય તો Origin/Destination Store, Cluster/Area/Ops Managers અને <strong>OmanLogistics@apparelgroup.com</strong> ને આ 3 વિગત સાથે જાણ કરો: <strong>Transfer Reference, Collection Date, Carton Count.</strong>'
        ]
      },
      {
        type: 'heading',
        text: 'B. પેન્ડિંગ ઇન્ટર-સ્ટોર ટ્રાન્સફર (2 દિવસનો નિયમ)'
      },
      {
        type: 'list',
        items: [
          'Originating/Receiving Store સાથે નિયમિત [[reconciliation]] કરો.',
          'સિસ્ટમ ટ્રાન્સફર બન્યાના <strong>2 દિવસથી વધુ સમય</strong> સુધી ઓપન રહેલા ટ્રાન્સફરને Origin/Peer Store, Cluster/Area/Ops Managers અને <strong>Inventory Team</strong> ને એસ્કેલેટ કરો.',
          'સ્થિતિ નક્કી કરો: (1) કલેક્શનની રાહમાં, (2) ડિલિવરી પેન્ડિંગ, અથવા (3) માલ મળી ગયો પણ સિસ્ટમમાં બંધ નથી થયો.'
        ]
      }
    ]
  },
  rightPage: {
    kicker: 'દિવસ કાઉન્ટર & ઇમેઇલ ડ્રાફ્ટ',
    title: '2 દિવસથી વધુ? તરત એસ્કેલેટ કરો!',
    blocks: [
      {
        type: 'sliderCalc',
        mode: 'days'
      },
      {
        type: 'emailDraft',
        title: 'ઝડપી એસ્કેલેશન ઇમેઇલ ડ્રાફ્ટ (કોપી કરો)'
      }
    ]
  }
};
