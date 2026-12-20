export default {
  id: 'ch-03',
  number: '03',
  title: 'કલેક્શન વિનંતી & WhatsApp',
  subtitle: 'સત્તાવાર કોર્પોરેટ ઇમેઇલ અને WhatsApp સંકલન',
  leftPage: {
    kicker: 'પ્રકરણ 03 · પિકઅપ અને સંદેશાવ્યવહાર',
    title: 'શિપમેન્ટ કલેક્શન વિનંતી કેવી રીતે કરવી?',
    lead: 'જ્યારે માલ પૂરેપૂરો પેક, લેબલવાળો, દસ્તાવેજ સાથે અને ડિસ્પેચ માટે તૈયાર હોય <strong>ત્યારે જ</strong> કલેક્શન વિનંતી મોકલો.',
    blocks: [
      {
        type: 'heading',
        text: 'સત્તાવાર કોર્પોરેટ ઇમેઇલ (ફરજિયાત)'
      },
      {
        type: 'list',
        items: [
          'કલેક્શન વિનંતી ફક્ત <strong>Corporate Email</strong> દ્વારા જ ઊભી કરવી.',
          'લાગુ પડતું હોય ત્યાં ભૌતિક જથ્થા સાથે મેળ ખાતી Consolidated [[manualNote]] સાથે જોડવી.',
          'અધૂરા દસ્તાવેજ અથવા તૈયાર ન થયેલા શિપમેન્ટથી <strong>કલેક્શનમાં વિલંબ અથવા રિશેડ્યુલિંગ</strong> થઈ શકે છે.'
        ]
      },
      {
        type: 'heading',
        text: 'WhatsApp ગ્રુપ સંકલન'
      },
      {
        type: 'list',
        items: [
          'નક્કી કરેલા WhatsApp ગ્રુપમાં Store, Cluster, Area, Operations Managers, Logistics પ્રતિનિધિઓ અને Drivers હોય છે.',
          'ઝડપી ફોલો-અપ, મૂવમેન્ટ અપડેટ અને નજીકના ડ્રાઇવર સાથે સંકલન માટે તે ઉપયોગી છે.'
        ]
      },
      {
        type: 'rule',
        tone: 'warn',
        label: 'યાદ રાખો',
        text: 'WhatsApp માત્ર સહાયક માધ્યમ છે — તે ક્યારેય સત્તાવાર Corporate Email અથવા ફરજિયાત દસ્તાવેજનું સ્થાન લઈ શકતું નથી.'
      }
    ]
  },
  rightPage: {
    kicker: 'ઇન્ટરેક્ટિવ નિર્ણય માર્ગદર્શિકા',
    title: 'શું મારો માલ કલેક્શન માટે તૈયાર છે?',
    blocks: [
      {
        type: 'flowchart',
        startLabel: 'પગલાં પસંદ કરીને સાચો નિર્ણય જાણો',
        start: 'q1',
        nodes: {
          q1: {
            question: 'શું તમામ કાર્ટન બરાબર પેક, સીલ અને લેબલ કરેલા છે?',
            choices: [
              { label: 'હા, બધું તૈયાર છે', next: 'q2' },
              { label: 'ના, હજી કામ બાકી છે', next: 'r_wait' }
            ]
          },
          q2: {
            question: 'શું Manual Transfer Note / System Transfer Doc તૈયાર છે?',
            choices: [
              { label: 'હા, દસ્તાવેજ તૈયાર છે', next: 'q3' },
              { label: 'ના, દસ્તાવેજ નથી', next: 'r_doc' }
            ]
          },
          q3: {
            question: 'તમારે પહેલાં કયો સંદેશ મોકલવો જોઈએ?',
            choices: [
              { label: 'Corporate Email', next: 'r_email' },
              { label: 'ફક્ત WhatsApp મેસેજ', next: 'r_wa' }
            ]
          },
          r_wait: {
            tone: 'warn',
            resultTitle: 'હમણાં વિનંતી ન મોકલો',
            result: 'અધૂરા પેકિંગથી કલેક્શન રદ કે મોડું થઈ શકે છે. પહેલાં પેકિંગ અને લેબલિંગ પૂર્ણ કરો.'
          },
          r_doc: {
            tone: 'danger',
            resultTitle: 'પહેલાં દસ્તાવેજ પૂર્ણ કરો',
            result: 'System Transfer / Manual Transfer Note વગર ડ્રાઇવરને માલ આપી શકાતો નથી.'
          },
          r_email: {
            tone: 'ok',
            resultTitle: 'બિલકુલ સાચું પગલું!',
            result: 'Corporate Email પર Manual Transfer Note સાથે કલેક્શન વિનંતી મોકલો. ત્યારબાદ ઝડપી ફોલો-અપ માટે WhatsApp ગ્રુપમાં અપડેટ આપી શકો છો.'
          },
          r_wa: {
            tone: 'danger',
            resultTitle: 'ફક્ત WhatsApp પૂરતું નથી',
            result: 'WhatsApp માત્ર ફોલો-અપ માટે છે — સત્તાવાર Corporate Email વિનંતી ફરજિયાત છે.'
          }
        }
      },
      {
        type: 'flipCards',
        cards: [
          {
            frontTitle: 'Corporate Email',
            frontSub: 'આનું મુખ્ય કામ શું છે?',
            backText: 'સત્તાવાર કલેક્શન વિનંતી, દસ્તાવેજોની નોંધ અને ઓડિટ ટ્રેસેબિલિટી.'
          },
          {
            frontTitle: 'WhatsApp ગ્રુપ',
            frontSub: 'ક્યારે વાપરવું?',
            backText: 'ડ્રાઇવર નજીક હોય ત્યારે ઝડપી સંકલન, લોકેશન અપડેટ અને ફોલો-અપ માટે.'
          }
        ]
      }
    ]
  }
};
