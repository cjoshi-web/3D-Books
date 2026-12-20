export default {
  id: 'ch-07',
  number: '07',
  title: 'હંગામી કાર્ટન પ્લેસમેન્ટ',
  subtitle: 'બેકડોર એક્સેસવાળા અન્ય સ્ટોર પર કાર્ટન રાખવાના નિયમો',
  leftPage: {
    kicker: 'પ્રકરણ 07 · ટૂંકા સમયનું પ્લેસમેન્ટ',
    title: 'અન્ય સ્ટોર પર હંગામી કાર્ટન રાખવાના નિયમો',
    lead: 'મોલ એક્સેસના પ્રતિબંધોના કારણે ક્યારેક કાર્ટન બેકડોર એક્સેસ ધરાવતા નજીકના [[facilitating|ફેસિલિટેટિંગ સ્ટોર]] પર રાખવા પડે છે.',
    blocks: [
      {
        type: 'heading',
        text: 'A. કલેક્શનની રાહ જોતા આઉટબાઉન્ડ કાર્ટન'
      },
      {
        type: 'list',
        items: [
          'Originating Store એ યોગ્ય પેકિંગ, લેબલ, દસ્તાવેજ અને Facilitating Store ની સહી (acknowledgement) લેવી.',
          '<strong>સમયમર્યાદા:</strong> કાર્ટન <strong>તે જ દિવસે અથવા વધુમાં વધુ બીજા દિવસે</strong> કલેક્ટ થઈ જવા જોઈએ.',
          'જો સમયસર કલેક્ટ ન થાય તો Transport/Logistics ને ફોલો-અપ કરો અને Cluster/Area/Ops Manager ને [[escalation|એસ્કેલેટ]] કરો.',
          'કલેક્શન સમયે Facilitating Store એ જથ્થો ગણી ડ્રાઇવરની સહી લેવી.'
        ]
      },
      {
        type: 'heading',
        text: 'B. ડ્રાઇવર દ્વારા મૂકેલા ઇનબાઉન્ડ કાર્ટન'
      },
      {
        type: 'list',
        items: [
          'Facilitating Store એ રસીદ સ્વીકારી તરત જ Destination Store ને જાણ કરવી.',
          '<strong>સમયમર્યાદા:</strong> કાર્ટન <strong>તે જ દિવસે અથવા બીજા દિવસે સવારે કામકાજના કલાકો પહેલાં</strong> Destination Store પર પહોંચી જવા જોઈએ.',
          'અંતિમ હેન્ડઓવર પર યોગ્ય સહી લેવી. વિલંબ થાય તો Cluster/Area/Ops Manager અને <strong>OmanLogistics@apparelgroup.com</strong> ને તરત જાણ કરો.'
        ]
      }
    ]
  },
  rightPage: {
    kicker: 'સમયમર્યાદા & જવાબદારી',
    title: 'આઉટબાઉન્ડ vs ઇનબાઉન્ડ સમયપત્રક',
    blocks: [
      {
        type: 'timelineCards',
        items: [
          {
            title: 'આઉટબાઉન્ડ (Outbound)',
            text: 'તે જ દિવસે અથવા વધુમાં વધુ બીજા દિવસે કલેક્શન પૂર્ણ થવું જોઈએ.'
          },
          {
            title: 'ઇનબાઉન્ડ (Inbound)',
            text: 'તે જ દિવસે અથવા બીજા દિવસે સવારે બિઝનેસ અવર્સ પહેલાં Destination Store પહોંચવું જોઈએ.'
          }
        ]
      },
      {
        type: 'rule',
        tone: 'danger',
        label: 'યાદ રાખો — આ સ્ટોરેજ નથી!',
        text: 'હંગામી પ્લેસમેન્ટને ક્યારેય ગોડાઉન/સ્ટોરેજ તરીકે ન વાપરવું. તે સમયગાળા દરમિયાન ભૌતિક સુરક્ષા ([[custody]]) Facilitating Store ની રહેશે અને સમયસર ક્લોઝરની જવાબદારી Origin/Destination Store ની રહેશે.'
      },
      {
        type: 'flipCards',
        cards: [
          {
            frontTitle: 'ભૌતિક સુરક્ષા કોની?',
            frontSub: 'હંગામી સમયગાળા દરમિયાન',
            backText: 'જ્યાં સુધી કાર્ટન Facilitating Store પર હોય ત્યાં સુધી તેની ભૌતિક [[custody|કસ્ટડી]] તે સ્ટોરની છે.'
          },
          {
            frontTitle: 'વિલંબ થાય તો કોને ઇમેઇલ?',
            frontSub: 'ઇનબાઉન્ડ કાર્ટન માટે',
            backText: 'Cluster / Area / Ops Manager અને OmanLogistics@apparelgroup.com ને તરત જાણ કરો.'
          }
        ]
      }
    ]
  }
};
