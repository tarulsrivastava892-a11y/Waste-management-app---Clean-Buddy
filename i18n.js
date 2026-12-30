export const LANG_STORAGE_KEY = 'clean-buddy-lang';

export const TRANSLATIONS = {
  en: {
    pageTitle: 'CLEAN BUDDY — Together for cleaner tomorrow',
    slogan: 'Together for cleaner tomorrow',
    sloganFull: 'Together for a cleaner tomorrow',
    needHelp: 'Need help?',
    privacyPolicy: 'Privacy Policy',
    contact: 'Contact',
    copyright: '© 2026 CLEAN BUDDY',

    // Auth view
    heroEyebrow: 'SMALL STEPS, BIG CHANGE',
    heroTitleHtml: 'A cleaner world<br>starts <em>with us.</em>',
    heroCopy: 'Build good habits, care for your neighborhood, and make every little action count.',
    heroFoot: '🌱  Better habits, brighter future',

    kickerLogin: 'WELCOME BACK',
    kickerRegister: 'JOIN THE COMMUNITY',
    kickerVerify: 'VERIFY YOUR EMAIL',
    titleLoginHtml: 'Let’s get you <em>in.</em>',
    titleRegisterHtml: 'Let’s get you <em>started.</em>',
    titleVerifyHtml: 'One quick <em>check.</em>',
    subLogin: 'Sign in to keep your good work going.',
    subRegister: 'Create a verified account with a strong password.',
    subVerify: 'We verify every email so only real accounts join CLEAN BUDDY.',

    nameLabel: 'Your name',
    namePlaceholder: 'e.g. Aanya Sharma',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@gmail.com',
    passwordLabel: 'Password',
    generatePassword: 'Generate one',
    passwordPlaceholderLogin: 'Enter your password',
    passwordPlaceholderRegister: '8+ chars with upper, lower, number & symbol',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    ruleLength: '8+ characters',
    ruleUpper: '1 uppercase letter',
    ruleLower: '1 lowercase letter',
    ruleNumber: '1 number',
    ruleSymbol: '1 special character',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot password?',

    verifyTitle: 'Check your inbox to verify',
    verifyBodyHtml: 'We sent a verification link to <strong id="verify-email-label"></strong>. Open the link (check spam too), then click below to continue.',
    verifyCheckBtn: 'I’ve verified my email',
    verifyResendBtn: 'Resend verification email',
    verifyResendIn: 'Resend in {s}s',
    verifyCancelBtn: 'Use a different email',

    submitLogin: 'Log in with email',
    submitRegister: 'Create account & send link',
    orDivider: 'or',
    googleBtn: 'Continue with Google',
    noAccount: 'Don’t have an account? ',
    hasAccount: 'Already have an account? ',
    registerBtn: 'Register',
    loginBtn: 'Log in',
    finePrintLead: 'Accounts require a verified email address and a strong password. ',
    footerCenter: 'Small steps. Cleaner streets. ♥',

    // Notices & validation
    noticeStrongReady: 'A strong password is ready. Save it somewhere safe before continuing.',
    noticeResetSent: 'If a verified account exists for this email, a password reset link is on its way.',
    noticeVerifySent: 'Verification email sent! Click the link in your inbox, then press "I’ve verified my email".',
    noticeNotVerifiedYet: 'Your email is not verified yet. Open the link we sent to your inbox, then continue.',
    noticeStillUnverified: 'Your email is still not verified. Please click the verification link in your inbox (or spam folder) and try again.',
    noticeResent: 'A new verification link has been sent to your email.',
    errName: 'Enter your name (1–80 characters).',
    errEmailInvalid: 'Enter a valid email address.',
    errEmailBlocked: 'Please use a real email address (disposable or test domains are not allowed).',
    errPasswordWeak: 'Use 8+ chars with uppercase, lowercase, a number, and a special character.',
    errPasswordEmpty: 'Enter your password.',

    // Awareness guide
    awHeaderLabel: 'A QUICK GUIDE TO WASTE',
    awSkip: 'Skip to dashboard',
    awHeroEyebrow: 'SMALL HABITS. BIG IMPACT.',
    awHeroTitleHtml: 'A cleaner community<br><em>starts with you.</em>',
    awHeroCopy: 'Sorting waste at the source makes recycling easier, reduces pollution, and helps keep our neighborhoods healthy.',
    chipReduce: '↘ Reduce',
    chipReuse: '↻ Reuse',
    chipRecycle: '♻ Recycle',
    chipCompost: '✿ Compost',
    startEyebrow: 'START HERE',
    startTitle: 'Sort it where it starts.',
    startCopy: 'Keep different kinds of waste separate at home, school, or work. A small step makes collection and recovery much easier.',

    sortEyebrow: 'WASTE SEGREGATION',
    sortTitle: 'Know what goes where',
    sortSub: 'Use the right bin and keep recyclable items clean and dry.',
    wetLabel: 'GREEN BIN · WET',
    wetTitle: 'Food & garden waste',
    wetItems: ['Food scraps', 'Vegetable peels', 'Garden waste'],
    wetAction: 'Compost when possible',
    dryLabel: 'BLUE BIN · DRY',
    dryTitle: 'Recyclables',
    dryItems: ['Paper & cardboard', 'Plastic & metal', 'Glass'],
    dryAction: 'Keep clean and dry',
    hazardLabel: 'RED / SPECIAL · HAZARDOUS',
    hazardTitle: 'Handle with care',
    hazardItems: ['Batteries & e-waste', 'Chemicals', 'Medical waste'],
    hazardAction: 'Use a special collection point',
    localGuidance: 'Bin colors can vary by area. Check your local collection rules, especially for hazardous and medical waste.',

    whyEyebrow: 'WHY IT MATTERS',
    whyTitle: 'A cleaner city means a healthier you.',
    benefits: [
      { title: 'Less pollution', desc: 'Helps keep our air, water, and soil clean.' },
      { title: 'Better health', desc: 'Reduces disease risks and helps keep communities safe.' },
      { title: 'Conserved resources', desc: 'More recycling means less waste sent to landfills.' },
      { title: 'Stronger communities', desc: 'Cleaner, safer, more beautiful neighborhoods benefit everyone.' }
    ],
    tipsEyebrow: 'SIMPLE WASTE MANAGEMENT TIPS',
    tipsTitle: 'Four good habits to keep',
    tips: [
      { title: 'Reduce', desc: 'Avoid single-use plastics and choose reusable products.' },
      { title: 'Reuse', desc: 'Give items a second life whenever possible.' },
      { title: 'Recycle', desc: 'Separate materials and put them in the right bin.' },
      { title: 'Compost', desc: 'Turn suitable organic waste into nutrient-rich compost.' }
    ],
    factsEyebrow: 'DID YOU KNOW?',
    factsTitle: 'Small choices add up.',
    facts: [
      'Recycling one ton of paper can save about 17 trees.',
      'Food waste in landfills produces methane, a harmful greenhouse gas.',
      'Recycling plastic can use up to 80% less energy than making it new.',
      'Separating waste can increase recycling rates by up to 50%.'
    ],
    awFooterText: 'Every small action counts. Sort it right and help keep your community clean. ',
    awContinue: 'Continue to your dashboard',
    awTapHint: 'Tap any card, habit, or fact below to read a related article online ↗',
    awReadGuide: 'Read guide ↗',
    awReadArticle: 'Read article ↗',
    awExtraEwaste: 'E-waste guide ↗',
    awExtraBattery: 'Battery safety ↗',
    awExtraMedical: 'Medical waste ↗',

    // Dashboard
    pointsLabel: 'POINTS',
    scanBtn: 'AI Bin scanner',
    welcomeEyebrow: 'YOUR COMMUNITY, YOUR IMPACT',
    welcomePrefix: 'Welcome,',
    welcomeSub: 'One small action at a time makes a cleaner neighborhood.',
    impactLabel: 'YOUR IMPACT SO FAR',
    actionsWord: 'actions',
    impactSub: 'Every good deed adds up.',
    quickActionsEyebrow: 'QUICK ACTIONS',
    quickActionsTitle: 'What would you like to do?',
    actionCount6: '6 ways to help',

    cardReportTitle: 'Report a waste issue',
    cardReportDesc: 'Tell us about litter or overflowing bins nearby.',
    cardReportLink: 'Make a report →',
    cardTrackTitle: 'Track your report',
    cardTrackDesc: 'See the latest update on an issue you reported.',
    cardTrackLink: 'View updates →',
    cardPickupTitle: 'Report pickup request',
    cardPickupDesc: 'Schedule a collection for recyclable waste.',
    cardPickupLink: 'Book a pickup →',
    cardHotspotsTitle: 'Community hotspots',
    cardHotspotsDesc: 'See where your neighborhood needs a hand.',
    cardHotspotsLink: 'Explore the map →',
    cardFeedbackTitle: 'Share feedback',
    cardFeedbackDesc: 'Help us make CLEAN BUDDY even better.',
    cardFeedbackLink: 'Tell us more →',
    cardReminderTitle: 'Send a reminder',
    cardReminderDesc: 'A gentle nudge for your next good habit.',
    cardReminderLink: 'Create reminder →',

    bannerTitle: 'Every small action counts.',
    bannerDesc: 'Sort it right, keep it green, and inspire your community.',
    navHome: 'Home',
    navReport: 'Report',
    navPickup: 'Pickup',
    navSettings: 'Settings',

    // Dialogs
    backToDashboard: '← Back to dashboard',
    closeBtn: 'Close',
    doneBtn: 'Done',
    languageLabel: 'Language / भाषा',
    dlgReportTitle: 'Report a waste issue',
    dlgReportCopy: 'Help your neighborhood team find and fix a waste problem.',
    dlgReportSubmit: 'Submit report',
    issueTypeLabel: 'Issue type',
    locationLabel: 'Location',
    locationPlaceholder: 'Street or nearby landmark',
    noteLabel: 'Add a note',
    notePlaceholder: 'What did you notice?',
    reportSavedCopy: 'Thanks! Your report has been saved to CLEAN BUDDY.',
    trackingCodeLabel: 'Tracking code:',
    reportBonusText: '🎉 +10 points earned! Total: {pts} pts · {disc}% off monthly garbage picker fee.',

    dlgTrackTitle: 'Track your reports',
    dlgTrackCopy: 'Your reports and the latest available status updates.',
    loadingReports: 'Loading your reports…',
    noReports: 'No reports yet. Your submitted reports will appear here.',
    statusLabel: 'Status:',

    dlgPickupTitle: 'Request a pickup',
    dlgPickupCopy: 'Tell us what you need collected and choose a convenient day.',
    dlgPickupSubmit: 'Request pickup',
    wasteTypeLabel: 'Waste type',
    pickupLocationLabel: 'Pickup location',
    pickupLocationPlaceholder: 'Address or nearby landmark',
    preferredDateLabel: 'Preferred date',
    pickupSavedCopy: 'Your pickup request has been saved.',

    dlgHotspotsTitle: 'Community hotspots',
    dlgHotspotsCopy: 'Recent locations reported by CLEAN BUDDY members.',
    loadingHotspots: 'Loading community hotspots…',
    noHotspots: 'No hotspots reported yet. Report a local issue to help map your neighborhood.',
    recentReportSingular: 'recent report',
    recentReportPlural: 'recent reports',

    dlgFeedbackTitle: 'Share your feedback',
    dlgFeedbackCopy: 'Your ideas help us make CLEAN BUDDY better.',
    dlgFeedbackSubmit: 'Send feedback',
    expLabel: 'How was your experience?',
    feedbackLabel: 'Your feedback',
    feedbackPlaceholder: 'Tell us what you think...',
    feedbackSavedCopy: 'Thanks for sharing your thoughts!',

    dlgReminderTitle: 'Habit reminders',
    dlgReminderCopy: 'Give yourself a friendly nudge to keep your green habits going.',
    dlgReminderSubmit: 'Save reminder',
    reminderLabel: 'Reminder',
    reminderPlaceholder: 'e.g. Put recycling out',
    dateLabel: 'Date',
    timeLabel: 'Time',
    savedRemindersTitle: 'Your saved reminders',
    loadingReminders: 'Loading reminders…',
    noReminders: 'No reminders saved yet.',
    noTimeSet: 'No time set',
    removeBtn: 'Remove',
    reminderSaved: 'Your reminder is saved.',

    dlgScanTitle: 'AI bin scanner',
    dlgScanCopy: 'Scan an item with your camera or choose a photo to identify the exact waste type and color-coded bin.',
    dlgScanClose: 'Close scanner',
    scanPlaceholderTitle: 'Frame one item in good light',
    scanPlaceholderSub: 'Keep the item centered and use a plain background.',
    scanOpenCamera: 'Open camera',
    scanChoosePhoto: 'Choose photo',
    scanIdentify: 'Identify with AI',
    scanStatusDefault: 'High-accuracy AI classifies waste into Green, Blue, Black, Yellow, or Red bins. Photos are not stored.',
    scanManualSummary: 'Or choose the item yourself',
    scanItemType: 'Item type',
    scanShowBin: 'Show suitable bin',
    scanHistoryTitle: 'Recent scans',
    scanHistorySub: 'Saved on this device',
    scanHistoryLoading: 'Loading saved scans…',
    scanHistoryEmpty: 'Your saved scan results will appear here.',
    scanAnalyzing: 'Analyzing your photo with AI…',
    scanCameraWait: 'Waiting for camera permission…',
    scanCameraReady: 'Camera is ready. Center one item, then tap Identify with AI.',
    scanPhotoReady: 'Photo ready. Tap Identify with AI to classify the waste and bin.',
    scanPrepLabel: 'Prep tip:',
    scanMaterialLabel: 'Material:',
    scanLowClarity: 'Try holding the item closer in brighter light for a more accurate bin match.',
    binLegendGreen: 'Green · Wet',
    binLegendBlue: 'Blue · Dry',
    binLegendBlack: 'Black · General',
    binLegendYellow: 'Yellow · Sanitary',
    binLegendRed: 'Red · Hazardous',
    binNameGreen: 'GREEN BIN',
    binNameBlue: 'BLUE BIN',
    binNameBlack: 'BLACK BIN',
    binNameYellow: 'YELLOW BIN',
    binNameRed: 'RED BIN',

    dlgSettingsTitle: 'Your settings',
    dlgSettingsCopy: 'Manage your verified CLEAN BUDDY account.',
    dlgSettingsSave: 'Save profile',
    signedInAs: 'Signed in as:',
    accountStatus: 'Status:',
    verifiedEmail: 'Verified email',
    displayNameLabel: 'Display name',
    displayNamePlaceholder: 'What should we call you?',
    logOutBtn: 'Log out',
    readPrivacyBtn: 'Read Privacy Policy',
    profileSaved: 'Your profile is saved.',

    dlgPrivacyTitle: 'Privacy Policy',
    dlgPrivacyCopy: 'How CLEAN BUDDY collects, uses, and protects your information.',

    helpTutorial: 'Help & Tutorial',
    dlgHelpTitle: 'Help & Quick Tutorial',
    dlgHelpCopy: 'Step-by-step guide to creating your account, signing in, and using CLEAN BUDDY.',
    helpTabAuth: 'Register & Login',
    helpTabDashboard: 'Using the Site',

    rewardsTitle: 'Your Points & Fee Discount',
    rewardsCopy: 'Welcome with 50 free points, earn +10 per successful report, and save on your monthly garbage picker fee.',
    toastTitle: 'Welcome gift: +50 points!',
    toastBadge: '{disc}% OFF monthly fee',
    toastBody: 'You get 50 bonus points on sign-up and +10 points for every successful waste report. Use your points for discounts on your monthly garbage picker fee!',
    toastDetails: 'View discount tiers →',
    toastOk: 'Got it',
    rewardsTotalLabel: 'Total points',
    rewardsDiscountLabel: 'Monthly fee discount',
    rewardsBreakdown: 'Welcome gift: <b>50 pts</b> + <b>{reports}</b> successful report(s) × 10 pts = <b>{pts} pts</b>',
    rewardsNextLabel: '{needed} more pts ({r} report(s)) for {next}% off',
    rewardsMaxLabel: 'Maximum 25% discount unlocked!',
    rewardsTierTitle: 'Discount tiers on monthly garbage picker fee',
    rewardsTierUnit: 'pts',
    rewardsOff: '{disc}% off',
    rewardsPillTitle: 'Points & monthly fee discount',

    // New 6-tab upgrade strings
    useGpsBtn: 'Use my GPS',
    pickOnMapBtn: 'Pick on map',
    hideMapBtn: 'Hide map',
    mapPickerHint: 'Tap anywhere on the map or drag the pin to set your exact spot.',
    gpsLocating: 'Finding location…',
    gpsFound: 'GPS location added',
    gpsApproxFallback: 'Exact GPS is blocked here—opened the map near {area}. Tap your exact spot!',
    gpsFallbackMap: 'Device GPS is unavailable here—tap the map or drag the pin to set your exact spot.',
    gpsPinSelected: 'Spot selected on map',
    gpsDenied: 'Location access denied. Pick on map or type the address.',
    gpsUnavailable: 'GPS is not available on this device. Pick on map or type the address.',
    gpsCoordsOnly: 'Coordinates saved (type a landmark if you like).',
    urgencyLabel: 'Urgency level',
    copyCodeBtn: 'Copy code',
    copiedBtn: 'Copied!',
    noteCountHint: '{n} / 1000 characters',

    photoProofLabel: 'Photo proof (required to prevent fake reports)',
    photoProofPickupLabel: 'Photo of waste for pickup (required)',
    photoTakeBtn: 'Take photo',
    photoCaptureBtn: 'Capture photo',
    photoUploadBtn: 'Upload photo',
    photoRemoveBtn: 'Remove',
    photoCancelCamBtn: 'Cancel camera',
    photoEmptyHint: 'Attach a clear photo of the waste or spot so our team can verify it.',
    photoReadyStatus: '✓ Photo ready ({kb} KB)',
    photoRequiredErr: 'Please add a photo of the waste or issue before submitting (helps prevent fake reports).',
    photoInvalidErr: 'Please choose a valid image file (JPG, PNG, or WebP).',
    photoCameraErr: 'Camera is unavailable here. Use "Upload photo" instead.',
    photoPreviewTitle: 'Attached photo proof',

    trackSearchPlaceholder: 'Search by #CB code, location, or type…',
    filterAll: 'All',
    filterFollowUp: 'Follow-up sent',
    noMatchingReports: 'No reports match your search or filter.',
    issueNotResolvedBtn: 'Issue not resolved?',
    escalationReasonLabel: 'Why is it unresolved?',
    escalationDetailsLabel: 'Details',
    escalationDetailsPlaceholder: 'What is still wrong at this spot?',
    escalationSubmitBtn: 'Send follow-up',
    escalationCancelBtn: 'Cancel',
    escalationSaved: 'Follow-up sent! We linked it to this report.',
    followUpBadge: 'Follow-up:',
    submittedOnLabel: 'Reported',

    timeSlotLabel: 'Preferred time slot',
    pastPickupsTitle: 'Your pickup requests',
    loadingPickups: 'Loading pickup requests…',
    noPickups: 'No pickup requests yet.',
    cancelPickupBtn: 'Cancel',
    pickupCancelledMsg: 'Pickup request cancelled.',
    confirmCancelPrompt: 'Tap again to confirm cancel',

    hotspotSearchPlaceholder: 'Search hotspot locations…',
    hotspotSeverityHigh: 'High (5+)',
    hotspotSeverityMedium: 'Medium (2–4)',
    hotspotSeverityLow: 'Low (1)',
    hotspotBadgeHigh: 'High',
    hotspotBadgeMedium: 'Medium',
    hotspotBadgeLow: 'Low',
    hotspotMapUnavailable: 'Map preview is unavailable right now. Browse the list below.',
    hotspotMapLoading: 'Loading interactive map…',
    hotspotNoMatches: 'No hotspots match your filter.',
    hotspotTapToFocus: 'Tap a location below to focus it on the map.',
    hotspotPinNotFound: 'Exact map pin not yet located for this label.',

    starRatingLabel: 'Rate your experience',
    starSelectedLabel: '{n} out of 5 stars',
    feedbackCategoryLabel: 'Category',
    pastFeedbackTitle: 'Your recent feedback',
    loadingFeedback: 'Loading your feedback…',
    noFeedback: 'No feedback sent yet.',

    quickPresetsLabel: 'Quick habit presets',
    presetWet: 'Take out wet waste',
    presetDry: 'Segregate dry recyclables',
    presetCompost: 'Check compost bin',
    presetEwaste: 'Drop off batteries / e-waste',
    repeatLabel: 'Repeat',
    markDoneBtn: 'Mark done',
    markUndoBtn: 'Undo',
    reminderCompletedTag: 'Done',
    reminderActiveCount: '{active} active · {done} done',

    // Option display labels (values stay canonical English for Firestore)
    options: {
      'Litter on the street': 'Litter on the street',
      'Overflowing bin': 'Overflowing bin',
      'Illegal dumping': 'Illegal dumping',
      'Dry recyclables': 'Dry recyclables',
      'E-waste': 'E-waste',
      'Garden waste': 'Garden waste',
      'Other': 'Other',
      'Great': 'Great',
      'Good': 'Good',
      'Could be better': 'Could be better',
      'Received': 'Received',
      'In progress': 'In progress',
      'Resolved': 'Resolved',
      'Requested': 'Requested',
      'Scheduled': 'Scheduled',
      'Completed': 'Completed',
      'Cancelled': 'Cancelled',
      'Normal': 'Normal',
      'High': 'High',
      'Urgent': 'Urgent',
      'Still not cleaned': 'Still not cleaned',
      'Partially cleaned': 'Partially cleaned',
      'Marked resolved incorrectly': 'Marked resolved incorrectly',
      'No response yet': 'No response yet',
      'Open': 'Open',
      'Under review': 'Under review',
      'Morning (8-11 AM)': 'Morning (8–11 AM)',
      'Afternoon (12-4 PM)': 'Afternoon (12–4 PM)',
      'Evening (4-7 PM)': 'Evening (4–7 PM)',
      'Anytime': 'Anytime',
      'App experience': 'App experience',
      'AI Bin scanner': 'AI Bin scanner',
      'Pickup service': 'Pickup service',
      'Report tracking': 'Report tracking',
      'Suggestion': 'Suggestion',
      'Bug report': 'Bug report',
      'None': 'Does not repeat',
      'Daily': 'Daily',
      'Weekly': 'Weekly',
      'Monthly': 'Monthly'
    }
  },

  hi: {
    pageTitle: 'CLEAN BUDDY — स्वच्छ कल के लिए साथ',
    slogan: 'स्वच्छ कल के लिए साथ',
    sloganFull: 'स्वच्छ कल के लिए हम सब साथ',
    needHelp: 'मदद चाहिए?',
    privacyPolicy: 'गोपनीयता नीति',
    contact: 'संपर्क',
    copyright: '© 2026 CLEAN BUDDY',

    // Auth view
    heroEyebrow: 'छोटे कदम, बड़ा बदलाव',
    heroTitleHtml: 'एक स्वच्छ दुनिया<br><em>हमसे शुरू होती है।</em>',
    heroCopy: 'अच्छी आदतें अपनाएँ, अपने आस-पड़ोस की देखभाल करें और हर छोटे काम को खास बनाएँ।',
    heroFoot: '🌱  बेहतर आदतें, उज्ज्वल भविष्य',

    kickerLogin: 'स्वागत है',
    kickerRegister: 'समुदाय से जुड़ें',
    kickerVerify: 'अपना ईमेल सत्यापित करें',
    titleLoginHtml: 'आइए <em>लॉग इन करें।</em>',
    titleRegisterHtml: 'आइए <em>शुरुआत करें।</em>',
    titleVerifyHtml: 'बस एक <em>जाँच।</em>',
    subLogin: 'अपना अच्छा काम जारी रखने के लिए साइन इन करें।',
    subRegister: 'मज़बूत पासवर्ड के साथ सत्यापित खाता बनाएँ।',
    subVerify: 'हम हर ईमेल सत्यापित करते हैं ताकि केवल असली खाते ही जुड़ें।',

    nameLabel: 'आपका नाम',
    namePlaceholder: 'जैसे: आन्या शर्मा',
    emailLabel: 'ईमेल पता',
    emailPlaceholder: 'you@gmail.com',
    passwordLabel: 'पासवर्ड',
    generatePassword: 'पासवर्ड बनाएँ',
    passwordPlaceholderLogin: 'अपना पासवर्ड दर्ज करें',
    passwordPlaceholderRegister: '8+ अक्षर: बड़ा, छोटा, अंक व विशेष चिह्न',
    showPassword: 'पासवर्ड दिखाएँ',
    hidePassword: 'पासवर्ड छिपाएँ',
    ruleLength: 'कम से कम 8 अक्षर',
    ruleUpper: '1 बड़ा अक्षर (A-Z)',
    ruleLower: '1 छोटा अक्षर (a-z)',
    ruleNumber: '1 अंक (0-9)',
    ruleSymbol: '1 विशेष चिह्न (@#$...)',
    rememberMe: 'मुझे याद रखें',
    forgotPassword: 'पासवर्ड भूल गए?',

    verifyTitle: 'सत्यापन के लिए इनबॉक्स देखें',
    verifyBodyHtml: 'हमने <strong id="verify-email-label"></strong> पर एक सत्यापन लिंक भेजा है। लिंक खोलें (स्पैम फ़ोल्डर भी देखें), फिर आगे बढ़ने के लिए नीचे क्लिक करें।',
    verifyCheckBtn: 'मैंने ईमेल सत्यापित कर लिया',
    verifyResendBtn: 'सत्यापन ईमेल फिर भेजें',
    verifyResendIn: '{s} सेकंड बाद भेजें',
    verifyCancelBtn: 'दूसरा ईमेल उपयोग करें',

    submitLogin: 'ईमेल से लॉग इन करें',
    submitRegister: 'खाता बनाएँ और लिंक भेजें',
    orDivider: 'या',
    googleBtn: 'Google से जारी रखें',
    noAccount: 'खाता नहीं है? ',
    hasAccount: 'पहले से खाता है? ',
    registerBtn: 'रजिस्टर करें',
    loginBtn: 'लॉग इन करें',
    finePrintLead: 'खातों के लिए सत्यापित ईमेल और मज़बूत पासवर्ड आवश्यक है। ',
    footerCenter: 'छोटे कदम। स्वच्छ सड़कें। ♥',

    // Notices & validation
    noticeStrongReady: 'मज़बूत पासवर्ड तैयार है। आगे बढ़ने से पहले इसे सुरक्षित स्थान पर लिख लें।',
    noticeResetSent: 'यदि इस ईमेल का सत्यापित खाता है, तो पासवर्ड रीसेट लिंक भेज दिया गया है।',
    noticeVerifySent: 'सत्यापन ईमेल भेज दिया गया! इनबॉक्स में लिंक खोलें, फिर "मैंने ईमेल सत्यापित कर लिया" दबाएँ।',
    noticeNotVerifiedYet: 'आपका ईमेल अभी सत्यापित नहीं हुआ है। भेजे गए लिंक को खोलकर आगे बढ़ें।',
    noticeStillUnverified: 'आपका ईमेल अभी भी सत्यापित नहीं है। कृपया इनबॉक्स (या स्पैम) में लिंक पर क्लिक करके फिर से प्रयास करें।',
    noticeResent: 'आपके ईमेल पर नया सत्यापन लिंक भेजा गया है।',
    errName: 'अपना नाम दर्ज करें (1–80 अक्षर)।',
    errEmailInvalid: 'सही ईमेल पता दर्ज करें।',
    errEmailBlocked: 'कृपया असली ईमेल पता दर्ज करें (अस्थायी या टेस्ट डोमेन मान्य नहीं हैं)।',
    errPasswordWeak: '8+ अक्षरों के साथ बड़ा, छोटा अक्षर, अंक और विशेष चिह्न शामिल करें।',
    errPasswordEmpty: 'अपना पासवर्ड दर्ज करें।',

    // Awareness guide
    awHeaderLabel: 'कचरा प्रबंधन मार्गदर्शिका',
    awSkip: 'डैशबोर्ड पर जाएँ',
    awHeroEyebrow: 'छोटी आदतें। बड़ा असर।',
    awHeroTitleHtml: 'एक स्वच्छ समाज<br><em>आपसे शुरू होता है।</em>',
    awHeroCopy: 'कचरे को स्रोत पर ही अलग करने से रीसाइक्लिंग आसान होती है, प्रदूषण घटता है और हमारा मोहल्ला स्वस्थ रहता है।',
    chipReduce: '↘ कम करें',
    chipReuse: '↻ पुनः उपयोग',
    chipRecycle: '♻ रीसायकल',
    chipCompost: '✿ खाद बनाएँ',
    startEyebrow: 'यहाँ से शुरू करें',
    startTitle: 'जहाँ कचरा बने, वहीं अलग करें।',
    startCopy: 'घर, स्कूल या दफ़्तर में अलग-अलग प्रकार के कचरे को अलग रखें। यह छोटा कदम सफाई और रीसाइक्लिंग को बहुत आसान बनाता है।',

    sortEyebrow: 'कचरा पृथक्करण',
    sortTitle: 'जानें कौन सा कचरा कहाँ जाए',
    sortSub: 'सही डस्टबिन का उपयोग करें और रीसायकल योग्य चीज़ों को साफ़ व सूखा रखें।',
    wetLabel: 'हरा डस्टबिन · गीला',
    wetTitle: 'खाने और बगीचे का कचरा',
    wetItems: ['बचा हुआ खाना', 'सब्ज़ियों के छिलके', 'बगीचे की पत्तियाँ'],
    wetAction: 'संभव हो तो खाद बनाएँ',
    dryLabel: 'नीला डस्टबिन · सूखा',
    dryTitle: 'रीसायकल योग्य कचरा',
    dryItems: ['कागज़ व गत्ता', 'प्लास्टिक व धातु', 'काँच'],
    dryAction: 'साफ़ और सूखा रखें',
    hazardLabel: 'लाल / विशेष · खतरनाक',
    hazardTitle: 'सावधानी से निपटान',
    hazardItems: ['बैटरी व ई-कचरा', 'रसायन', 'मेडिकल कचरा'],
    hazardAction: 'विशेष संग्रह केंद्र पर दें',
    localGuidance: 'डस्टबिन के रंग क्षेत्र के अनुसार बदल सकते हैं। खासकर खतरनाक और मेडिकल कचरे के लिए स्थानीय नियमों की जाँच करें।',

    whyEyebrow: 'यह क्यों ज़रूरी है',
    whyTitle: 'स्वच्छ शहर मतलब स्वस्थ आप।',
    benefits: [
      { title: 'कम प्रदूषण', desc: 'हमारी हवा, पानी और मिट्टी को साफ़ रखने में मदद करता है।' },
      { title: 'बेहतर स्वास्थ्य', desc: 'बीमारियों का जोखिम घटाता है और समाज को सुरक्षित रखता है।' },
      { title: 'संसाधनों की बचत', desc: 'ज़्यादा रीसाइक्लिंग से लैंडफिल में कम कचरा जाता है।' },
      { title: 'मज़बूत समुदाय', desc: 'स्वच्छ और सुंदर मोहल्ले से सभी को फ़ायदा होता है।' }
    ],
    tipsEyebrow: 'सरल कचरा प्रबंधन सुझाव',
    tipsTitle: 'चार अच्छी आदतें',
    tips: [
      { title: 'कम करें (Reduce)', desc: 'सिंगल-यूज़ प्लास्टिक से बचें और पुनः उपयोग योग्य चीज़ें चुनें।' },
      { title: 'पुनः उपयोग (Reuse)', desc: 'जहाँ संभव हो, वस्तुओं को दूसरा जीवन दें।' },
      { title: 'रीसायकल (Recycle)', desc: 'कचरा अलग करें और सही डस्टबिन में डालें।' },
      { title: 'खाद (Compost)', desc: 'जैविक कचरे को उपजाऊ खाद में बदलें।' }
    ],
    factsEyebrow: 'क्या आप जानते हैं?',
    factsTitle: 'छोटे फैसले बड़ा बदलाव लाते हैं।',
    facts: [
      'एक टन कागज़ रीसायकल करने से लगभग 17 पेड़ बच सकते हैं।',
      'लैंडफिल में खाने का कचरा मीथेन बनाता है, जो हानिकारक ग्रीनहाउस गैस है।',
      'प्लास्टिक रीसायकल करने में नया बनाने से 80% तक कम ऊर्जा लगती है।',
      'कचरा अलग करने से रीसाइक्लिंग दर 50% तक बढ़ सकती है।'
    ],
    awFooterText: 'हर छोटा कदम मायने रखता है। कचरा सही अलग करें और अपना समुदाय स्वच्छ रखें। ',
    awContinue: 'अपने डैशबोर्ड पर जाएँ',
    awTapHint: 'संबंधित ऑनलाइन लेख पढ़ने के लिए नीचे किसी भी कार्ड, आदत या तथ्य पर क्लिक करें ↗',
    awReadGuide: 'गाइड पढ़ें ↗',
    awReadArticle: 'लेख पढ़ें ↗',
    awExtraEwaste: 'ई-कचरा गाइड ↗',
    awExtraBattery: 'बैटरी सुरक्षा ↗',
    awExtraMedical: 'मेडिकल कचरा ↗',

    // Dashboard
    pointsLabel: 'अंक',
    scanBtn: 'AI डस्टबिन स्कैनर',
    welcomeEyebrow: 'आपका समुदाय, आपका योगदान',
    welcomePrefix: 'स्वागत है,',
    welcomeSub: 'एक समय में एक छोटा कदम आपके मोहल्ले को स्वच्छ बनाता है।',
    impactLabel: 'अब तक आपका योगदान',
    actionsWord: 'कार्य',
    impactSub: 'हर अच्छा काम मायने रखता है।',
    quickActionsEyebrow: 'त्वरित कार्य',
    quickActionsTitle: 'आप क्या करना चाहेंगे?',
    actionCount6: 'मदद के 6 तरीके',

    cardReportTitle: 'कचरे की शिकायत करें',
    cardReportDesc: 'आस-पास फैले कचरे या भरे हुए डस्टबिन की सूचना दें।',
    cardReportLink: 'रिपोर्ट दर्ज करें →',
    cardTrackTitle: 'अपनी रिपोर्ट ट्रैक करें',
    cardTrackDesc: 'अपनी दर्ज शिकायत की नवीनतम स्थिति देखें।',
    cardTrackLink: 'अपडेट देखें →',
    cardPickupTitle: 'पिकअप अनुरोध भेजें',
    cardPickupDesc: 'रीसायकल योग्य कचरे के संग्रह के लिए समय तय करें।',
    cardPickupLink: 'पिकअप बुक करें →',
    cardHotspotsTitle: 'सामुदायिक हॉटस्पॉट',
    cardHotspotsDesc: 'देखें कि आपके क्षेत्र में कहाँ मदद की ज़रूरत है।',
    cardHotspotsLink: 'हॉटस्पॉट देखें →',
    cardFeedbackTitle: 'सुझाव साझा करें',
    cardFeedbackDesc: 'CLEAN BUDDY को और बेहतर बनाने में हमारी मदद करें।',
    cardFeedbackLink: 'विचार लिखें →',
    cardReminderTitle: 'रिमाइंडर लगाएँ',
    cardReminderDesc: 'अपनी अगली अच्छी आदत के लिए प्यारा सा याद दिलाने वाला अलर्ट।',
    cardReminderLink: 'रिमाइंडर बनाएँ →',

    bannerTitle: 'हर छोटा कदम मायने रखता है।',
    bannerDesc: 'सही छँटाई करें, हरियाली रखें और दूसरों को प्रेरित करें।',
    navHome: 'होम',
    navReport: 'रिपोर्ट',
    navPickup: 'पिकअप',
    navSettings: 'सेटिंग्स',

    // Dialogs
    backToDashboard: '← डैशबोर्ड पर वापस जाएँ',
    closeBtn: 'बंद करें',
    doneBtn: 'हो गया',
    languageLabel: 'भाषा / Language',
    dlgReportTitle: 'कचरे की शिकायत दर्ज करें',
    dlgReportCopy: 'अपनी टीम को समस्या ढूँढने और ठीक करने में मदद करें।',
    dlgReportSubmit: 'रिपोर्ट भेजें',
    issueTypeLabel: 'समस्या का प्रकार',
    locationLabel: 'स्थान',
    locationPlaceholder: 'सड़क या पास का लैंडमार्क',
    noteLabel: 'विवरण जोड़ें',
    notePlaceholder: 'आपने क्या देखा?',
    reportSavedCopy: 'धन्यवाद! आपकी रिपोर्ट CLEAN BUDDY में सहेज ली गई है।',
    trackingCodeLabel: 'ट्रैकिंग कोड:',
    reportBonusText: '🎉 +10 अंक मिले! कुल: {pts} अंक · मासिक कचरा संग्रह शुल्क पर {disc}% छूट।',

    dlgTrackTitle: 'अपनी रिपोर्ट ट्रैक करें',
    dlgTrackCopy: 'आपकी रिपोर्ट और उनकी नवीनतम स्थिति।',
    loadingReports: 'आपकी रिपोर्ट लोड हो रही हैं…',
    noReports: 'अभी कोई रिपोर्ट नहीं है। आपकी दर्ज रिपोर्ट यहाँ दिखेंगी।',
    statusLabel: 'स्थिति:',

    dlgPickupTitle: 'पिकअप का अनुरोध करें',
    dlgPickupCopy: 'बताएँ कि कौन सा कचरा उठाना है और अपनी सुविधा का दिन चुनें।',
    dlgPickupSubmit: 'पिकअप अनुरोध भेजें',
    wasteTypeLabel: 'कचरे का प्रकार',
    pickupLocationLabel: 'पिकअप स्थान',
    pickupLocationPlaceholder: 'पता या पास का लैंडमार्क',
    preferredDateLabel: 'पसंदीदा तारीख',
    pickupSavedCopy: 'आपका पिकअप अनुरोध सहेज लिया गया है।',

    dlgHotspotsTitle: 'सामुदायिक हॉटस्पॉट',
    dlgHotspotsCopy: 'सदस्यों द्वारा रिपोर्ट किए गए हालिया स्थान।',
    loadingHotspots: 'हॉटस्पॉट लोड हो रहे हैं…',
    noHotspots: 'अभी कोई हॉटस्पॉट दर्ज नहीं है। रिपोर्ट दर्ज कर मदद करें।',
    recentReportSingular: 'हालिया रिपोर्ट',
    recentReportPlural: 'हालिया रिपोर्ट',

    dlgFeedbackTitle: 'अपना सुझाव साझा करें',
    dlgFeedbackCopy: 'आपके विचार CLEAN BUDDY को बेहतर बनाने में मदद करते हैं।',
    dlgFeedbackSubmit: 'फ़ीडबैक भेजें',
    expLabel: 'आपका अनुभव कैसा रहा?',
    feedbackLabel: 'आपका संदेश',
    feedbackPlaceholder: 'अपने विचार लिखें...',
    feedbackSavedCopy: 'अपने विचार साझा करने के लिए धन्यवाद!',

    dlgReminderTitle: 'आदत रिमाइंडर',
    dlgReminderCopy: 'अपनी हरी आदतों को जारी रखने के लिए एक याद दिलाने वाला संदेश।',
    dlgReminderSubmit: 'रिमाइंडर सहेजें',
    reminderLabel: 'रिमाइंडर',
    reminderPlaceholder: 'जैसे: रीसाइक्लिंग बाहर रखें',
    dateLabel: 'तारीख',
    timeLabel: 'समय',
    savedRemindersTitle: 'आपके सहेजे गए रिमाइंडर',
    loadingReminders: 'रिमाइंडर लोड हो रहे हैं…',
    noReminders: 'अभी कोई रिमाइंडर नहीं है।',
    noTimeSet: 'समय तय नहीं',
    removeBtn: 'हटाएँ',
    reminderSaved: 'आपका रिमाइंडर सहेज लिया गया है।',

    dlgScanTitle: 'AI डस्टबिन स्कैनर',
    dlgScanCopy: 'कचरे का सटीक प्रकार और सही रंगीन डस्टबिन (हरा, नीला, काला, पीला या लाल) जानने के लिए फ़ोटो स्कैन करें।',
    dlgScanClose: 'स्कैनर बंद करें',
    scanPlaceholderTitle: 'अच्छी रोशनी में एक वस्तु सामने रखें',
    scanPlaceholderSub: 'वस्तु को बीच में और साफ़ पृष्ठभूमि पर रखें।',
    scanOpenCamera: 'कैमरा खोलें',
    scanChoosePhoto: 'फ़ोटो चुनें',
    scanIdentify: 'AI से पहचानें',
    scanStatusDefault: 'सटीक AI कचरे को हरा, नीला, काला, पीला या लाल डस्टबिन में बाँटता है। आपकी फ़ोटो सहेजी नहीं जाती।',
    scanManualSummary: 'या खुद वस्तु चुनें',
    scanItemType: 'वस्तु का प्रकार',
    scanShowBin: 'सही डस्टबिन दिखाएँ',
    scanHistoryTitle: 'हालिया स्कैन',
    scanHistorySub: 'इस डिवाइस पर सहेजे गए',
    scanHistoryLoading: 'सहेजे गए स्कैन लोड हो रहे हैं…',
    scanHistoryEmpty: 'आपके सहेजे गए स्कैन यहाँ दिखेंगे।',
    scanAnalyzing: 'AI आपकी फ़ोटो की जाँच कर रहा है…',
    scanCameraWait: 'कैमरा अनुमति की प्रतीक्षा है…',
    scanCameraReady: 'कैमरा तैयार है। वस्तु को बीच में रखकर AI से पहचानें दबाएँ।',
    scanPhotoReady: 'फ़ोटो तैयार है। सही डस्टबिन जानने के लिए AI से पहचानें दबाएँ।',
    scanPrepLabel: 'सुझाव:',
    scanMaterialLabel: 'सामग्री:',
    scanLowClarity: 'और सटीक पहचान के लिए वस्तु को रोशनी में थोड़ा पास लाकर फ़ोटो लें।',
    binLegendGreen: 'हरा · गीला',
    binLegendBlue: 'नीला · सूखा',
    binLegendBlack: 'काला · सामान्य',
    binLegendYellow: 'पीला · सैनिटरी',
    binLegendRed: 'लाल · खतरनाक',
    binNameGreen: 'हरा डस्टबिन',
    binNameBlue: 'नीला डस्टबिन',
    binNameBlack: 'काला डस्टबिन',
    binNameYellow: 'पीला डस्टबिन',
    binNameRed: 'लाल डस्टबिन',

    dlgSettingsTitle: 'आपकी सेटिंग्स',
    dlgSettingsCopy: 'अपना सत्यापित CLEAN BUDDY खाता प्रबंधित करें।',
    dlgSettingsSave: 'प्रोफ़ाइल सहेजें',
    signedInAs: 'साइन इन ईमेल:',
    accountStatus: 'स्थिति:',
    verifiedEmail: 'सत्यापित ईमेल',
    displayNameLabel: 'प्रदर्शित नाम',
    displayNamePlaceholder: 'हम आपको क्या कहकर बुलाएँ?',
    logOutBtn: 'लॉग आउट',
    readPrivacyBtn: 'गोपनीयता नीति पढ़ें',
    profileSaved: 'आपकी प्रोफ़ाइल सहेज ली गई है।',

    dlgPrivacyTitle: 'गोपनीयता नीति',
    dlgPrivacyCopy: 'CLEAN BUDDY आपकी जानकारी कैसे एकत्र, उपयोग और सुरक्षित रखता है।',

    helpTutorial: 'मदद और गाइड',
    dlgHelpTitle: 'मदद और त्वरित ट्यूटोरियल',
    dlgHelpCopy: 'खाता बनाने, लॉग इन करने और CLEAN BUDDY का उपयोग करने की सरल चरण-दर-चरण मार्गदर्शिका।',
    helpTabAuth: 'रजिस्टर और लॉग इन',
    helpTabDashboard: 'साइट का उपयोग',

    rewardsTitle: 'आपके अंक और शुल्क छूट',
    rewardsCopy: 'पहले साइन-इन पर 50 मुफ़्त अंक, हर सफल रिपोर्ट पर +10 अंक, और मासिक कचरा संग्रह शुल्क पर छूट पाएँ।',
    toastTitle: 'स्वागत उपहार: +50 अंक!',
    toastBadge: 'मासिक शुल्क पर {disc}% छूट',
    toastBody: 'खाता बनाने पर आपको 50 बोनस अंक मिलते हैं और हर सफल कचरा रिपोर्ट पर +10 अंक। इन अंकों से मासिक कचरा संग्रह शुल्क पर छूट पाएँ!',
    toastDetails: 'छूट के स्तर देखें →',
    toastOk: 'समझ गया',
    rewardsTotalLabel: 'कुल अंक',
    rewardsDiscountLabel: 'मासिक शुल्क छूट',
    rewardsBreakdown: 'स्वागत उपहार: <b>50 अंक</b> + <b>{reports}</b> सफल रिपोर्ट × 10 अंक = <b>{pts} अंक</b>',
    rewardsNextLabel: '{next}% छूट के लिए {needed} अंक ({r} रिपोर्ट) और चाहिए',
    rewardsMaxLabel: 'अधिकतम 25% छूट अनलॉक हो गई है!',
    rewardsTierTitle: 'मासिक कचरा संग्रह शुल्क छूट के स्तर',
    rewardsTierUnit: 'अंक',
    rewardsOff: '{disc}% छूट',
    rewardsPillTitle: 'अंक और मासिक शुल्क छूट',

    // New 6-tab upgrade strings (HI)
    useGpsBtn: 'मेरा GPS उपयोग करें',
    pickOnMapBtn: 'नक्शे पर चुनें',
    hideMapBtn: 'नक्शा बंद करें',
    mapPickerHint: 'सटीक स्थान चुनने के लिए नक्शे पर टैप करें या पिन को खींचें।',
    gpsLocating: 'स्थान ढूँढ रहे हैं…',
    gpsFound: 'GPS स्थान जोड़ दिया गया',
    gpsApproxFallback: 'यहाँ सटीक GPS अवरुद्ध है—{area} के पास नक्शा खोला गया है। अपना सटीक स्थान टैप करें!',
    gpsFallbackMap: 'यहाँ डिवाइस GPS उपलब्ध नहीं है—सटीक स्थान चुनने के लिए नक्शे पर टैप करें या पिन खींचें।',
    gpsPinSelected: 'नक्शे पर स्थान चुना गया',
    gpsDenied: 'स्थान अनुमति अस्वीकृत। नक्शे पर चुनें या पता लिखें।',
    gpsUnavailable: 'इस डिवाइस पर GPS उपलब्ध नहीं है। नक्शे पर चुनें या पता लिखें।',
    gpsCoordsOnly: 'निर्देशांक सहेजे गए (चाहें तो लैंडमार्क लिखें)।',
    urgencyLabel: 'गंभीरता स्तर',
    copyCodeBtn: 'कोड कॉपी करें',
    copiedBtn: 'कॉपी हो गया!',
    noteCountHint: '{n} / 1000 अक्षर',

    photoProofLabel: 'फ़ोटो प्रमाण (फ़र्जी रिपोर्ट रोकने के लिए आवश्यक)',
    photoProofPickupLabel: 'पिकअप के लिए कचरे की फ़ोटो (आवश्यक)',
    photoTakeBtn: 'फ़ोटो लें',
    photoCaptureBtn: 'फ़ोटो खींचें',
    photoUploadBtn: 'फ़ोटो अपलोड करें',
    photoRemoveBtn: 'हटाएँ',
    photoCancelCamBtn: 'कैमरा बंद करें',
    photoEmptyHint: 'कचरे या स्थान की स्पष्ट फ़ोटो जोड़ें ताकि टीम सत्यापित कर सके।',
    photoReadyStatus: '✓ फ़ोटो संलग्न ({kb} KB)',
    photoRequiredErr: 'कृपया सबमिट करने से पहले कचरे या समस्या की फ़ोटो जोड़ें (यह फ़र्जी रिपोर्ट रोकने में मदद करता है)।',
    photoInvalidErr: 'कृपया मान्य इमेज फ़ाइल (JPG, PNG या WebP) चुनें।',
    photoCameraErr: 'यहाँ कैमरा उपलब्ध नहीं है। "फ़ोटो अपलोड करें" का उपयोग करें।',
    photoPreviewTitle: 'संलग्न फ़ोटो प्रमाण',

    trackSearchPlaceholder: '#CB कोड, स्थान या प्रकार से खोजें…',
    filterAll: 'सभी',
    filterFollowUp: 'फ़ॉलो-अप भेजा गया',
    noMatchingReports: 'आपकी खोज से कोई रिपोर्ट मेल नहीं खाती।',
    issueNotResolvedBtn: 'समस्या हल नहीं हुई?',
    escalationReasonLabel: 'समस्या अभी क्यों बनी है?',
    escalationDetailsLabel: 'विवरण',
    escalationDetailsPlaceholder: 'उस स्थान पर अभी क्या समस्या बाकी है?',
    escalationSubmitBtn: 'फ़ॉलो-अप भेजें',
    escalationCancelBtn: 'रद्द करें',
    escalationSaved: 'फ़ॉलो-अप भेज दिया गया! इसे इस रिपोर्ट से जोड़ा गया।',
    followUpBadge: 'फ़ॉलो-अप:',
    submittedOnLabel: 'दर्ज तिथि',

    timeSlotLabel: 'पसंदीदा समय स्लॉट',
    pastPickupsTitle: 'आपके पिकअप अनुरोध',
    loadingPickups: 'पिकअप अनुरोध लोड हो रहे हैं…',
    noPickups: 'अभी कोई पिकअप अनुरोध नहीं है।',
    cancelPickupBtn: 'रद्द करें',
    pickupCancelledMsg: 'पिकअप अनुरोध रद्द कर दिया गया।',
    confirmCancelPrompt: 'रद्द की पुष्टि के लिए फिर दबाएँ',

    hotspotSearchPlaceholder: 'हॉटस्पॉट स्थान खोजें…',
    hotspotSeverityHigh: 'अधिक (5+)',
    hotspotSeverityMedium: 'मध्यम (2–4)',
    hotspotSeverityLow: 'कम (1)',
    hotspotBadgeHigh: 'अधिक',
    hotspotBadgeMedium: 'मध्यम',
    hotspotBadgeLow: 'कम',
    hotspotMapUnavailable: 'अभी मैप उपलब्ध नहीं है। नीचे सूची देखें।',
    hotspotMapLoading: 'इंटरैक्टिव मैप लोड हो रहा है…',
    hotspotNoMatches: 'आपके फ़िल्टर से कोई हॉटस्पॉट मेल नहीं खाता।',
    hotspotTapToFocus: 'मैप पर देखने के लिए नीचे किसी स्थान पर क्लिक करें।',
    hotspotPinNotFound: 'इस स्थान का सटीक पिन अभी मैप पर नहीं मिला।',

    starRatingLabel: 'अपना अनुभव रेट करें',
    starSelectedLabel: '5 में से {n} स्टार',
    feedbackCategoryLabel: 'श्रेणी',
    pastFeedbackTitle: 'आपके पिछले सुझाव',
    loadingFeedback: 'सुझाव लोड हो रहे हैं…',
    noFeedback: 'अभी कोई सुझाव नहीं भेजा गया।',

    quickPresetsLabel: 'त्वरित आदत सुझाव',
    presetWet: 'गीला कचरा बाहर निकालें',
    presetDry: 'सूखा रीसायकल कचरा अलग करें',
    presetCompost: 'कम्पोस्ट डिब्बा जाँचें',
    presetEwaste: 'बैटरी / ई-कचरा जमा करें',
    repeatLabel: 'दोहराव',
    markDoneBtn: 'पूर्ण करें',
    markUndoBtn: 'पूर्ववत',
    reminderCompletedTag: 'पूर्ण',
    reminderActiveCount: '{active} सक्रिय · {done} पूर्ण',

    options: {
      'Litter on the street': 'सड़क पर कचरा',
      'Overflowing bin': 'भरा हुआ डस्टबिन',
      'Illegal dumping': 'अवैध कचरा फेंकना',
      'Dry recyclables': 'सूखा रीसायकल कचरा',
      'E-waste': 'ई-कचरा',
      'Garden waste': 'बगीचे का कचरा',
      'Other': 'अन्य',
      'Great': 'बहुत अच्छा',
      'Good': 'अच्छा',
      'Could be better': 'और बेहतर हो सकता है',
      'Received': 'प्राप्त हुआ',
      'In progress': 'प्रगति पर',
      'Resolved': 'हल हो गया',
      'Requested': 'अनुरोध किया गया',
      'Scheduled': 'निर्धारित',
      'Completed': 'पूर्ण',
      'Cancelled': 'रद्द',
      'Normal': 'सामान्य',
      'High': 'अधिक',
      'Urgent': 'अत्यंत ज़रूरी',
      'Still not cleaned': 'अभी भी साफ़ नहीं हुआ',
      'Partially cleaned': 'आधा ही साफ़ हुआ',
      'Marked resolved incorrectly': 'गलत तरीके से हल चिह्नित',
      'No response yet': 'अभी तक कोई जवाब नहीं',
      'Open': 'खुला',
      'Under review': 'समीक्षाधीन',
      'Morning (8-11 AM)': 'सुबह (8–11 बजे)',
      'Afternoon (12-4 PM)': 'दोपहर (12–4 बजे)',
      'Evening (4-7 PM)': 'शाम (4–7 बजे)',
      'Anytime': 'कभी भी',
      'App experience': 'ऐप का अनुभव',
      'AI Bin scanner': 'AI डस्टबिन स्कैनर',
      'Pickup service': 'पिकअप सेवा',
      'Report tracking': 'रिपोर्ट ट्रैकिंग',
      'Suggestion': 'सुझाव',
      'Bug report': 'त्रुटि रिपोर्ट',
      'None': 'दोहराव नहीं',
      'Daily': 'रोज़ाना',
      'Weekly': 'साप्ताहिक',
      'Monthly': 'मासिक'
    }
  }
};

export function getSavedLang() {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLang(lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang === 'hi' ? 'hi' : 'en');
  } catch {
    // ignore storage errors
  }
}

export function privacyContentFor(lang) {
  if (lang === 'hi') {
    return `<div class="privacy-body">
      <p class="privacy-updated">अंतिम अपडेट: 30 दिसंबर 2026</p>
      <section class="privacy-section">
        <h3>1. हम कौन सी खाता जानकारी एकत्र करते हैं</h3>
        <p>जब आप खाता बनाते हैं या Google से साइन इन करते हैं, तो हम आपका नाम, सत्यापित ईमेल पता, अकाउंट ID और भूमिका Firebase Firestore में सहेजते हैं। आपका पासवर्ड केवल Firebase Authentication द्वारा सुरक्षित रूप से संभाला जाता है और हमारे डेटाबेस में कभी नहीं रखा जाता।</p>
      </section>
      <section class="privacy-section">
        <h3>2. रिपोर्ट, पिकअप, सुझाव और रिमाइंडर</h3>
        <p>CLEAN BUDDY में आप जो भी जानकारी जमा करते हैं, केवल वही सहेजी जाती है:</p>
        <ul>
          <li><strong>कचरा रिपोर्ट:</strong> समस्या का प्रकार, स्थान, वैकल्पिक विवरण, ट्रैकिंग कोड, स्थिति और समय।</li>
          <li><strong>पिकअप अनुरोध:</strong> कचरे का प्रकार, स्थान, पसंदीदा तारीख, स्थिति और समय।</li>
          <li><strong>सुझाव और रिमाइंडर:</strong> रेटिंग/संदेश तथा रिमाइंडर शीर्षक और वैकल्पिक समय।</li>
        </ul>
      </section>
      <section class="privacy-section">
        <h3>3. सामुदायिक हॉटस्पॉट (कोई निजी डेटा साझा नहीं)</h3>
        <p>हॉटस्पॉट में केवल स्थान का नाम और कुल रिपोर्ट की संख्या दिखाई जाती है। आपका नाम, ईमेल, अकाउंट ID या नोट्स कभी दूसरों को नहीं दिखाए जाते।</p>
      </section>
      <section class="privacy-section">
        <h3>4. AI डस्टबिन स्कैनर और कैमरा गोपनीयता</h3>
        <p>जब आप <strong>AI से पहचानें</strong> दबाते हैं, तो फ़ोटो को केवल तुरंत कचरा पहचानने और रंगीन डस्टबिन बताने के लिए सुरक्षित सर्वर के माध्यम से AI को भेजा जाता है। आपकी फ़ोटो कहीं सहेजी नहीं जाती। केवल हालिया स्कैन का छोटा टेक्स्ट विवरण आपके ब्राउज़र में स्थानीय रूप से सहेजा जाता है।</p>
      </section>
      <section class="privacy-section">
        <h3>5. “मुझे याद रखें” और स्थानीय स्टोरेज</h3>
        <p><strong>मुझे याद रखें</strong> चुनने पर आपका लॉग इन सत्र ब्राउज़र बंद करने के बाद भी बना रहता है और केवल आपका ईमेल पता स्थानीय रूप से सहेजा जाता है (पासवर्ड कभी नहीं)।</p>
      </section>
      <section class="privacy-section">
        <h3>6. सुरक्षा और संपर्क</h3>
        <p>डेटाबेस तक पहुँच के लिए सत्यापित ईमेल और सुरक्षा नियम लागू हैं। सेटिंग्स में आप अपना नाम बदल सकते हैं और रिमाइंडर हटा सकते हैं। किसी भी प्रश्न या डेटा हटाने के अनुरोध के लिए <a href="mailto:hello@cleanbuddy.org">hello@cleanbuddy.org</a> पर ईमेल करें।</p>
      </section>
    </div>`;
  }
  return `<div class="privacy-body">
    <p class="privacy-updated">Last updated: December 30, 2026</p>
    <section class="privacy-section">
      <h3>1. Account information we collect</h3>
      <p>When you create an account or sign in with Google, we store your display name, verified email address, account ID, and role in Firebase Firestore so your profile and activity stay linked to you. Your password is handled strictly by Firebase Authentication and is never stored in plain text or in our database.</p>
    </section>
    <section class="privacy-section">
      <h3>2. Reports, pickups, feedback &amp; reminders</h3>
      <p>When you submit actions in CLEAN BUDDY, we save only the details you provide:</p>
      <ul>
        <li><strong>Waste reports:</strong> issue type, location/landmark, optional note, tracking code, status, and timestamp.</li>
        <li><strong>Pickup requests:</strong> waste type, location, preferred date, status, and timestamp.</li>
        <li><strong>Feedback &amp; reminders:</strong> rating/message, and reminder title with optional date/time.</li>
      </ul>
    </section>
    <section class="privacy-section">
      <h3>3. Community hotspots (no personal data shared)</h3>
      <p>The Community Hotspots view displays only aggregated location labels and total report counts. Your name, email address, account ID, and report notes are never exposed to other users.</p>
    </section>
    <section class="privacy-section">
      <h3>4. AI Bin Scanner &amp; camera privacy</h3>
      <p>When you tap <strong>Identify with AI</strong>, the captured frame is sent securely to our server strictly to classify the item and recommend the right color-coded bin. Photos are <strong>not stored</strong> on the server. Only a short text summary of recent scans (item name, bin color, and time) is saved locally in your browser storage.</p>
    </section>
    <section class="privacy-section">
      <h3>5. Cookies, local storage &amp; “Remember me”</h3>
      <p>If you check <strong>Remember me</strong>, your sign-in session persists across browser restarts and only your email address is saved locally to pre-fill the login form (never your password). If unchecked, your session clears when you close the tab or browser.</p>
    </section>
    <section class="privacy-section">
      <h3>6. Security, access &amp; your choices</h3>
      <p>All database access requires a verified email address and is protected by security rules so you can only access your own private records (authorized admins review reports, pickups, and feedback to update statuses). You can edit your display name in Settings and remove saved reminders anytime.</p>
    </section>
    <section class="privacy-section">
      <h3>7. Contact &amp; data requests</h3>
      <p>CLEAN BUDDY is a community-focused personal project. For privacy questions or to request deletion of your account and submitted data, email <a href="mailto:hello@cleanbuddy.org">hello@cleanbuddy.org</a>.</p>
    </section>
  </div>`;
}

export function helpContentFor(lang, activeTab = 'auth') {
  const isHi = lang === 'hi';
  const authActive = activeTab !== 'dashboard';

  const tabs = isHi
    ? { auth: 'रजिस्टर और लॉग इन', dash: 'साइट का उपयोग' }
    : { auth: 'Register & Login', dash: 'Using the Site' };

  const authSteps = isHi
    ? [
        {
          title: 'नया खाता बनाएँ (Register)',
          text: 'लॉग इन कार्ड के नीचे <strong>रजिस्टर करें</strong> पर क्लिक करें। अपना पूरा नाम और एक <strong>असली ईमेल पता</strong> दर्ज करें (अस्थायी या नकली ईमेल स्वीकार नहीं किए जाते)।'
        },
        {
          title: 'मज़बूत पासवर्ड चुनें',
          text: 'कम से कम 8 अक्षर रखें जिनमें 1 बड़ा अक्षर (A-Z), 1 छोटा अक्षर (a-z), 1 अंक (0-9) और 1 विशेष चिह्न (@#$...) हो। आप <strong>पासवर्ड बनाएँ</strong> बटन से सुरक्षित पासवर्ड भी तैयार कर सकते हैं।'
        },
        {
          title: 'अपना ईमेल सत्यापित करें',
          text: 'सबमिट करने पर आपके ईमेल पर एक सत्यापन लिंक भेजा जाएगा। अपना इनबॉक्स (या स्पैम फ़ोल्डर) खोलकर लिंक पर क्लिक करें, फिर वापस आकर <strong>मैंने ईमेल सत्यापित कर लिया</strong> दबाएँ।'
        },
        {
          title: 'लॉग इन और “मुझे याद रखें”',
          text: 'सत्यापन के बाद आप ईमेल और पासवर्ड से या सीधे <strong>Google से जारी रखें</strong> बटन से लॉग इन कर सकते हैं। यदि आप <strong>मुझे याद रखें</strong> चुनते हैं, तो ब्राउज़र बंद करने के बाद भी आप लॉग इन रहेंगे और आपका ईमेल अगली बार अपने आप भर जाएगा (पासवर्ड कभी सहेजा नहीं जाता)।'
        },
        {
          title: 'पासवर्ड भूल गए?',
          text: 'अपना ईमेल लिखें और <strong>पासवर्ड भूल गए?</strong> पर क्लिक करें। यदि उस ईमेल पर सत्यापित खाता है, तो पासवर्ड रीसेट लिंक भेज दिया जाएगा।'
        },
        {
          title: 'भाषा बदलें (EN / हिंदी)',
          text: 'ऊपरी दाएँ कोने में <strong>EN / हिंदी</strong> बटन दबाकर कभी भी पूरी साइट की भाषा बदलें। आपकी पसंद सहेजी जाती है।'
        }
      ]
    : [
        {
          title: 'Create your account',
          text: 'Click <strong>Register</strong> below the login form. Enter your name and a <strong>real email address</strong> (fake or disposable email domains are blocked).'
        },
        {
          title: 'Pick a strong password',
          text: 'Use 8+ characters with an uppercase letter, lowercase letter, number, and special symbol—or click <strong>Generate one</strong> to create a strong password automatically.'
        },
        {
          title: 'Verify your email',
          text: 'After submitting, check your inbox (and spam folder) for the verification link. Open the link, then return here and press <strong>I’ve verified my email</strong>.'
        },
        {
          title: 'Sign in & use “Remember me”',
          text: 'Log in with your email/password or click <strong>Continue with Google</strong>. Check <strong>Remember me</strong> to stay signed in across browser restarts and auto-fill your email next time (your password is never stored locally).'
        },
        {
          title: 'Forgot your password?',
          text: 'Type your registered email address and click <strong>Forgot password?</strong> to receive a password reset link in your inbox.'
        },
        {
          title: 'Switch language anytime',
          text: 'Use the <strong>EN / हिंदी</strong> toggle in the top corner to switch between English and Hindi instantly. Your choice is remembered on reload.'
        }
      ];

  const dashSteps = isHi
    ? [
        {
          title: 'त्वरित कचरा मार्गदर्शिका',
          text: 'साइन इन के बाद आप गीला (हरा डस्टबिन), सूखा (नीला डस्टबिन) और खतरनाक (लाल/विशेष डस्टबिन) कचरा अलग करने की सरल जानकारी देखते हैं। आप कभी भी <strong>डैशबोर्ड पर जाएँ</strong> दबा सकते हैं।'
        },
        {
          title: 'कचरे की शिकायत दर्ज और ट्रैक करें',
          text: '<strong>कचरे की शिकायत करें</strong> चुनें, समस्या का प्रकार व स्थान लिखकर सबमिट करें। आपको एक <strong>#CB-</strong> ट्रैकिंग कोड मिलेगा, जिससे <strong>अपनी रिपोर्ट ट्रैक करें</strong> में स्थिति देख सकते हैं।'
        },
        {
          title: 'पिकअप अनुरोध बुक करें',
          text: 'सूखे रीसायकल कचरे, ई-कचरे या बगीचे के कचरे के लिए <strong>पिकअप अनुरोध भेजें</strong> खोलें, स्थान और पसंदीदा तारीख चुनें।'
        },
        {
          title: 'AI डस्टबिन स्कैनर',
          text: 'शीर्ष बार में <strong>AI डस्टबिन स्कैनर</strong> दबाकर कैमरे से वस्तु स्कैन करें, फ़ोटो अपलोड करें या सूची से चुनें। AI सटीक रूप से हरा, नीला, काला, पीला या लाल डस्टबिन सुझाता है। फ़ोटो सहेजी नहीं जाती।'
        },
        {
          title: 'हॉटस्पॉट, रिमाइंडर और सुझाव',
          text: '<strong>सामुदायिक हॉटस्पॉट</strong> में देखें कहाँ सफाई की ज़्यादा ज़रूरत है, <strong>रिमाइंडर लगाएँ</strong> में अच्छी आदतों का अलर्ट सहेजें, और <strong>सुझाव साझा करें</strong> से अपने विचार भेजें।'
        },
        {
          title: 'अंक, सेटिंग्स और लॉग आउट',
          text: 'हर रिपोर्ट और पिकअप से आपके <strong>अंक (POINTS)</strong> बढ़ते हैं। ऊपर <strong>⚙ सेटिंग्स</strong> से अपना नाम बदलें, भाषा बदलें, गोपनीयता नीति पढ़ें या लॉग आउट करें।'
        }
      ]
    : [
        {
          title: 'Quick Waste Awareness Guide',
          text: 'Right after sign-in, review how to sort Green (wet/compost), Blue (dry recyclables), and Red (hazardous) waste. Tap <strong>Skip to dashboard</strong> anytime to jump straight in.'
        },
        {
          title: 'Report a waste issue & track it',
          text: 'Open <strong>Report a waste issue</strong>, pick the issue type, enter a street or landmark, and submit. Save your <strong>#CB-</strong> tracking code and check live status updates inside <strong>Track your report</strong>.'
        },
        {
          title: 'Request a recycling pickup',
          text: 'Use <strong>Report pickup request</strong> to schedule collection for dry recyclables, e-waste, or garden waste with your preferred date.'
        },
        {
          title: 'Use the AI Bin Scanner',
          text: 'Tap <strong>AI Bin scanner</strong> in the top bar to scan an item with your camera, upload a photo, or pick manually. AI classifies waste into Green, Blue, Black, Yellow, or Red bins with prep tips—photos are never stored.'
        },
        {
          title: 'Hotspots, reminders & feedback',
          text: 'See neighborhood areas with frequent reports in <strong>Community hotspots</strong>, save habit alerts in <strong>Send a reminder</strong>, and share ideas under <strong>Share feedback</strong>.'
        },
        {
          title: 'Points, Settings & Privacy',
          text: 'Each report or pickup boosts your <strong>POINTS</strong> and impact counter. Open <strong>⚙ Settings</strong> to edit your name, switch EN/हिंदी, read the Privacy Policy, or log out safely.'
        }
      ];

  const renderSteps = (steps) =>
    `<ol class="help-steps">${steps
      .map(
        (step, idx) =>
          `<li class="help-step"><span class="help-step-num" aria-hidden="true">${idx + 1}</span><div><h3>${step.title}</h3><p>${step.text}</p></div></li>`
      )
      .join('')}</ol>`;

  const contactNote = isHi
    ? 'अभी भी मदद चाहिए? हमें <a href="mailto:hello@cleanbuddy.org">hello@cleanbuddy.org</a> पर ईमेल करें।'
    : 'Still stuck or need help? Email us at <a href="mailto:hello@cleanbuddy.org">hello@cleanbuddy.org</a>.';

  return `<div class="help-body">
    <div class="help-tabs" role="tablist" aria-label="${isHi ? 'ट्यूटोरियल अनुभाग' : 'Tutorial sections'}">
      <button type="button" role="tab" class="help-tab${authActive ? ' active' : ''}" aria-selected="${authActive ? 'true' : 'false'}" data-help-tab="auth">${tabs.auth}</button>
      <button type="button" role="tab" class="help-tab${!authActive ? ' active' : ''}" aria-selected="${!authActive ? 'true' : 'false'}" data-help-tab="dashboard">${tabs.dash}</button>
    </div>
    <div class="help-panel" data-help-panel="auth"${authActive ? '' : ' hidden'}>
      ${renderSteps(authSteps)}
    </div>
    <div class="help-panel" data-help-panel="dashboard"${!authActive ? '' : ' hidden'}>
      ${renderSteps(dashSteps)}
    </div>
    <p class="help-contact-note">${contactNote}</p>
  </div>`;
}
