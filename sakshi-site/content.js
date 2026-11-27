/**
 * ALL TEXT, NAMES, JOKES, AND SETTINGS LIVE HERE.
 * Edit anything inside SITE_CONTENT without touching app.js or index.html.
 */
window.SITE_CONTENT = {
  names: {
    her: 'Sakshi',
    me: 'Yasharth',
  },

  meta: {
    pageTitle: 'A Totally Normal Website for Sakshi',
    stepFormat: 'Step {current} of {total}',
    laughsEmoji: '😂',
    laughsLabel: 'Laughs',
    navAriaLabel: 'Screen navigation',
    nextButtonDefault: 'Next →',
  },

  whatsapp: {
    // Replace with your number including country code, digits only (e.g. "919876543210")
    numberWithCountryCode: '916391343298',
    prefilledMessage:
      'Okay fine, I survived the website. Yes, come pick me up on your bike 🙂',
  },

  callback: {
    // Planted on Screen 1, resurfaces on Screen 8
    loadingLine: 'Removing 47 failed pickup lines…',
    finaleMention:
      'P.S. Remember the 47 failed pickup lines from the loading screen? Still zero regrets.',
  },

  screens: {
    loader: {
      tag: '✨ Strictly Confidential',
      title: "Loading Sakshi's personalized website…",
      subtitle: 'Please hold while my last two brain cells assemble this.',
      statusLines: [
        { pct: 18, text: 'Compiling charm… 18% (buffer empty, improvising)' },
        { pct: 43, text: 'Removing 47 failed pickup lines…' },
        { pct: 69, text: 'Fueling up the bike & pretending to be chill…' },
        { pct: 88, text: 'Hiding evidence of how long I spent on this font…' },
        { pct: 100, text: 'Ready! Surprisingly, zero crashes.' },
      ],
      revealButton: 'Open My Gift →',
    },

    certificate: {
      tag: '🏆 Official Paperwork',
      title: 'Certificate of Excellence',
      subtitle: 'Recognized by an extremely biased (and obsessed) panel of one (1) guy.',
      headerText: 'THIS CERTIFIES THAT',
      awardText:
        'is hereby certified as Having a Dangerously Pretty Smile (and Officially Turning Yasharth Completely Obsessed).',
      signedBy: 'Signed: Yasharth, Slightly Obsessed & Ready with a Helmet',
      stampText: '100% VERIFIED',
      stampButton: 'Tap to Stamp Seal 🔏',
      stampedFeedback: 'Officially sealed. No take-backs.',
      nextButton: 'Read the Fine Print →',
    },

    terms: {
      tag: '📜 Binding Contract',
      title: 'Terms & Conditions',
      subtitle: 'Please review these completely reasonable clauses before continuing.',
      scrollClauses: [
        '1. Yasharth reserves the right to pull up on his bike saying "I\'m 5 mins away" when he has not yet located the spare helmet.',
        '2. The user (Sakshi) agrees to accept unlimited hangout invitations with minimal eye-rolling.',
        '3. If Yasharth tells a bad joke, at least a polite pity-chuckle is contractually appreciated.',
        '4. Being mildly (okay, very) obsessed with Sakshi\'s pretty smile is officially a feature, not a bug.',
      ],
      checkboxes: [
        {
          id: 'hangouts',
          label: 'I agree to accept an unreasonable number of hangout invitations.',
          sticky: false,
          preChecked: false,
        },
        {
          id: 'jokes',
          label: 'I accept that Yasharth thinks he is much funnier than he actually is.',
          sticky: true,
          preChecked: true,
          stickyWarning: 'Nice try! That box is legally glued shut.',
        },
        {
          id: 'vibe',
          label: 'I agree to let Yasharth pick me up on his bike and take me out.',
          sticky: false,
          preChecked: false,
        },
      ],
      incompleteHint: 'Tick all boxes to unlock the truth →',
      nextButton: 'I Accept (Probably) →',
    },

    pitchVsReality: {
      tag: '📱 Side-by-Side Audit',
      title: 'The Pitch vs. Reality',
      subtitle: 'How Yasharth tries to play it cool vs. what actually goes into asking you out.',
      leftHeader: 'The Cool Pitch',
      rightHeader: 'Actual Reality',
      pairs: [
        {
          pitch: '"Want to hang out sometime? Totally chill, no big deal."',
          reality: 'Completely obsessed with you and spent 45 minutes rewriting one text.',
        },
        {
          pitch: '"I\'ll pick you up on my bike, super smooth and effortless."',
          reality: 'Already practiced handing you the spare helmet in his head three times.',
        },
        {
          pitch: 'Trying to act normal whenever you flash that pretty smile.',
          reality: 'Instantly forgets his own name and builds an entire website to ask you out.',
        },
      ],
      nextButton: 'Play the Mini-Game →',
    },

    miniGame: {
      tag: '🎮 Quick Reflex Test',
      title: 'Dodge the Red Flag',
      subtitle: 'Drag anywhere on the board with one thumb. Catch the good stuff, dodge Yasharth\'s flaws.',
      startButton: 'Start Game ▶',
      replayButton: 'Play Again ↺',
      instructions: 'Catch 8 good treats or survive 18s without losing 3 hearts.',
      scoreLabel: 'Score',
      timeLabel: 'Time',
      livesLabel: 'Hearts',
      catcherLabel: 'Sakshi',
      flagEmoji: '🚩',
      heartEmoji: '❤️',
      brokenHeartEmoji: '💔',
      plusOneText: '+1',
      secondsSuffix: 's',
      targetScore: 8,
      roundSeconds: 18,
      maxLives: 3,
      hitFlashPrefix: 'Dodge failed: ',
      goodItems: [
        { emoji: '🎶', label: 'Good music' },
        { emoji: '🌮', label: 'Snacks' },
        { emoji: '🏍️', label: 'Bike ride' },
      ],
      redFlags: [
        'Way too obsessed',
        'Says 5 mins, means 40',
        'Distracted by your smile',
        'Bad pun incoming',
      ],
      winTitle: 'You Survived!',
      winText: 'Flawless dodging! You somehow survived my personality.',
      loseTitle: 'Red Flag Overload!',
      loseText: 'Oof, caught too many red flags. In my defense, they\'re adorable.',
      nextButton: 'Consult the Crystal Ball →',
    },

    fortune: {
      tag: '🔮 100% Scientific',
      title: 'The Us Fortune Teller',
      subtitle: 'Tap the crystal ball for an undeniably accurate prediction.',
      ballEmoji: '🔮',
      ballPrompt: 'Tap to reveal destiny',
      tapAgainPrompt: 'Tap again for another prophecy ✨',
      initialSlipText: 'Your future is currently buffering… give it a tap.',
      fortunes: [
        'Outlook good: I\'ll pick you up on my bike, we\'ll take 25 minutes deciding what to do, and still have a great time.',
        'I see a strong chance of laughing at something dumb on the back of a bike soon.',
        'Prediction: One pretty smile from you and Yasharth will completely forget his sentence.',
        'High probability of an elite adventure happening very soon.',
        'The stars say you deserve a great time. Conveniently, I have a bike and zero chill.',
        'Warning: Yasharth will make a callback joke and look proud of himself.',
        'Future sight: Zero awkward silences, several dramatic tangents.',
        'The universe recommends saying yes to going out before this website expires.',
        'Forecast: 100% chance of a bike pickup, 0% chance I stop smiling the whole ride.',
        'Destiny says: One of us will say "wait I forgot what I was saying" mid-sentence.',
        'Lucky number: 1 (as in, our first proper date pending your approval).',
        'Crystal ball verdict: A solid 10/10 chance Yasharth is obsessed and wants to take you out.',
      ],
      nextButton: 'Rate Yasharth →',
    },

    rateMe: {
      tag: '📊 Performance Review',
      title: 'Rate Me Honestly',
      subtitle: 'Slide carefully. My ego is held together with tape.',
      scaleMax: 10,
      categories: [
        {
          id: 'texting',
          label: 'Texting Speed',
          initial: 7,
          reactions: {
            low: 'A {score}/10? I promise I was staring at the ceiling crafting a reply.',
            mid: 'A {score}/10? Respectable! I will take a solid mid-tier grade any day.',
            high: '{score}/10?! Screenshot this for my resume immediately.',
          },
        },
        {
          id: 'effort',
          label: 'Asking-Out Effort',
          initial: 6,
          reactions: {
            low: '{score}/10?! I coded a whole website and prepped a spare helmet! Tough crowd.',
            mid: 'A {score}/10? Fair, clearly I need to step up my game on the actual date.',
            high: '{score}/10! Overthinking finally paid off. Grab your helmet, I\'m picking you up.',
          },
        },
        {
          id: 'humor',
          label: 'Humor',
          initial: 8,
          reactions: {
            low: '{score}/10?! This is slander. My jokes are at least a 6.',
            mid: '{score}/10 is acceptable, though I promise I\'m funnier in person.',
            high: '{score}/10! Finally, someone who gets my genius-level comedy.',
          },
        },
      ],
      nextButton: 'Final Bulletin →',
    },

    finale: {
      tag: '📺 BREAKING NEWS',
      tickerLabel: 'LIVE BULLETIN',
      title: 'BREAKING: Obsessed local man wants to pick Sakshi up on his bike and take her out.',
      subtitle: 'Sources confirm one pretty smile ruined his chill, so he coded this instead of playing it cool.',
      acceptButton: 'Yes, let\'s go out 🎉',
      dodgeButton: 'Let me think 🤔',
      dodgeCaptions: [
        'Let me think 🤔',
        'Wait, really?',
        'Are you sure??',
        'This button has trust issues',
        'My pride is shrinking',
        'Okay now you\'re chasing it',
        'Please? I\'ve got the spare helmet ready 🏍️',
      ],
      dodgeTrailPrefix: 'Attempt #{count}: ',
      acceptedTitle: 'IT\'S OFFICIAL!',
      acceptedSubtitle: 'Confetti deployed. Tap below if WhatsApp didn\'t open automatically:',
      openWhatsappButton: 'Send Confirmation on WhatsApp 💬',
      restartButton: 'Replay from the start ↺',
    },
  },
};
