// Introduction — Verbatim text from "Escape the System: Break the Job Trap" (Page 1)

export default {
  id: 'intro',
  number: '00',
  title: 'Introduction',
  subtitle: 'Escape the System · The journey begins here.',
  leftPage: {
    kicker: 'Escape the System · Start Here',
    title: 'Introduction',
    lead: 'We all grow up inside systems—family expectations, society’s rules, unspoken pressures, and the invisible habits we inherit without realizing it. These systems shape the way we think, act, and even define ourselves. Some of them guide us, but many hold us back. They create fear where there should be courage, confusion where there should be clarity, and doubts where confidence should grow.',
    blocks: [
      {
        type: 'paragraph',
        text: '<em>Escape the System</em> is not about fighting the world. It’s about understanding the invisible structures that influence our choices and learning how to rise above them. It is a guide for anyone who wants to break free from mental barriers, rewrite their story, and live with intention instead of autopilot.'
      },
      {
        type: 'infographic',
        kind: 'vs',
        icon: 'compass',
        eyebrow: 'Mental Shift Map',
        title: 'Autopilot Conditioning vs. Intentional Living',
        leftLabel: 'Invisible Systems',
        rightLabel: 'Escape the System',
        items: [
          {
            tag: 'Mindset',
            left: 'Inherited rules, silent fears & external approval',
            right: 'Clear awareness before falling into traps'
          },
          {
            tag: 'Identity',
            left: 'Letting the world define your worth for you',
            right: 'Understanding your worth & rewriting your story'
          },
          {
            tag: 'Action',
            left: 'Confusion, self-doubt & drifting on autopilot',
            right: 'Courage, clarity & choosing who you become'
          }
        ]
      }
    ]
  },
  rightPage: {
    kicker: 'Introduction · Page 1',
    title: '',
    lead: 'My inspiration for writing this series comes from a deeply personal place. I want my children to step into life with awareness—not uncertainty. I want them to see the traps before they fall into them, understand their worth before the world tries to define it for them, and build their future with strength rather than fear. This book is my way of giving them a head start in understanding what took me years to uncover.',
    blocks: [
      {
        type: 'paragraph',
        text: 'Whether you are my child or a reader walking your own unique path, this book is for you. Every chapter is crafted to open your mind, challenge your thinking, and give you the tools to rise above the noise around you. By understanding the systems that shape you, you gain the power to choose who you truly want to become.'
      },
      {
        type: 'closingLine',
        text: 'The journey begins here.'
      },
      {
        type: 'infographic',
        kind: 'pillars',
        icon: 'layers',
        eyebrow: 'Core Purpose Blueprint',
        title: 'Why This Book Exists — The Head-Start Promise',
        items: [
          {
            badge: '01',
            title: 'Spot Invisible Traps',
            text: 'See unspoken pressures and career myths clearly before stepping into them.',
            tone: 'primary'
          },
          {
            badge: '02',
            title: 'Claim Your Own Worth',
            text: 'Build inner clarity instead of waiting for titles or crowds to validate you.',
            tone: 'ok'
          },
          {
            badge: '03',
            title: 'Rise Above the Noise',
            text: 'Turn years of hard-won lessons into deliberate strategy from day one.',
            tone: 'gold'
          }
        ],
        footer: 'By understanding the systems that shape you, you gain the power to choose who you truly become.'
      }
    ]
  }
};
