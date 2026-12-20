export default {
  id: 'ch-09',
  number: '09',
  title: 'એસેટ સુરક્ષા & જવાબદારી',
  subtitle: 'સ્ટોર મેનેજરની જવાબદારી, અંતિમ ચેકલિસ્ટ અને ક્વિઝ',
  leftPage: {
    kicker: 'પ્રકરણ 09 · ફરજિયાત પાલન',
    title: 'સ્ટોર એસેટ કસ્ટડી & મેનેજમેન્ટ જવાબદારી',
    lead: 'તમામ [[merchandise]], નોન-મર્ચન્ડાઇઝ, [[fixtures]], ડિસ્પ્લે મટીરીયલ અને અન્ય સ્ટોર એસેટ્સ સંબંધિત <strong>Store Manager</strong> ની [[custody]] અને જવાબદારી હેઠળ રહે છે.',
    blocks: [
      {
        type: 'list',
        items: [
          'Store Manager ની ગેરહાજરીમાં નિયુક્ત <strong>Store In-Charge</strong> સ્ટોર એસેટ્સની સુરક્ષાની જવાબદારી સંભાળશે.',
          'દરેક એસેટ મૂવમેન્ટ મંજૂર, દસ્તાવેજીકૃત અને સહી કરેલું હોવું જોઈએ.',
          'બેદરકારી, ખોટા હેન્ડલિંગ કે SOP ભંગથી થયેલું કોઈપણ નુકસાન, ઘટ કે અણનોંધાયેલું મૂવમેન્ટ <strong>ગંભીરતાથી લેવાશે</strong>.',
          'જે તે તબક્કે જે પક્ષ પાસે માલ ભૌતિક રીતે હોય (સ્ટોર, ડ્રાઇવર, ફેસિલિટેટિંગ સ્ટોર) તે તે તબક્કાની કસ્ટડી માટે જવાબદાર રહેશે.'
        ]
      },
      {
        type: 'rule',
        tone: 'ok',
        label: 'ફરજિયાત અમલ અને બ્રીફિંગ',
        text: 'તમામ Store Managers એ આ SOP મળ્યાની રસીદ આપવી અને શિપમેન્ટ રિસીવિંગ, ડિસ્પેચ, સ્ટોક ટ્રાન્સફર તથા એસેટ મેનેજમેન્ટ સાથે જોડાયેલા દરેક સ્ટાફને સમજાવવું ફરજિયાત છે.'
      },
      {
        type: 'signoff',
        regards: 'શુભેચ્છાઓ સાથે,',
        name: 'અભિજીત મિશ્રા (Abhijit Mishra)',
        role: 'Logistics Manager — Central Logistics — Oman'
      }
    ]
  },
  rightPage: {
    kicker: 'જ્ઞાન ચકાસણી & અંતિમ તૈયારી',
    title: 'ટૂંકી ક્વિઝ અને SOP ચેકલિસ્ટ',
    blocks: [
      {
        type: 'quiz',
        question: '1. Seaport/Airport થી આવેલા શિપમેન્ટમાં કાર્ટન ઓછા હોય તો કેટલા સમયમાં રિપોર્ટ કરવો?',
        options: [
          '48 કલાકમાં',
          'તરત જ (Immediately upon receipt)',
          'અઠવાડિયાના અંતે'
        ],
        answerIndex: 1,
        explanation: 'Seaport/Airport, અન્ય GCC અને કુરિયરના કાર્ટન/પેકેજ તફાવત તરત જ OmanLogistics@apparelgroup.com પર રિપોર્ટ કરવા.'
      },
      {
        type: 'quiz',
        question: '2. શું WhatsApp મેસેજ એ Corporate Email કલેક્શન વિનંતીનો વિકલ્પ છે?',
        options: [
          'હા, WhatsApp પૂરતું છે',
          'ના — Corporate Email ફરજિયાત છે'
        ],
        answerIndex: 1,
        explanation: 'WhatsApp માત્ર ઝડપી ફોલો-અપ માટે છે; સત્તાવાર Corporate Email અને Manual Transfer Note ફરજિયાત છે.'
      },
      {
        type: 'checklist',
        title: 'અંતિમ SOP સ્વીકાર ચેકલિસ્ટ',
        doneLabel: '✓ અભિનંદન! તમે સંપૂર્ણ શિપમેન્ટ SOP પુસ્તક પૂર્ણ કર્યું.',
        items: [
          'મેં આઉટબાઉન્ડ, હેન્ડઓવર અને રિસીવિંગના નિયમો સમજ્યા',
          'મને વેરિઅન્સ ઇમેઇલ અને સમયમર્યાદા (Immediately / 48 hrs) ખબર છે',
          'હું મારી સ્ટોર ટીમને આ SOP અંગે બ્રીફ કરીશ'
        ]
      }
    ]
  }
};
