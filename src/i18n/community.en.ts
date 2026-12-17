export const communityEn = {
  'community.tag': 'Unreviewed',
  'community.tagFull': 'Community · unreviewed',
  'community.technical': 'Technical detail',
  'community.close': 'Close',
  'community.catalogNote':
    'Their authors publish them and nobody on the team has reviewed them. Each one runs on its author’s server, so install only the ones you trust.',
  'community.catalogLoading': 'Loading community addons…',
  'community.catalogFailed':
    'We could not load the community addons right now. The rest of the catalog works as usual.',
  'community.catalogNoJs': 'Turn on JavaScript to see the community addons.',
  'community.retry': 'Try again',
  'community.err.URL_INVALID':
    'That address is not valid. Write the full manifest URL, starting with https:// and without a username or password.',
  'community.err.URL_BLOCKED':
    'We cannot open that address: it is local, private or on this same site. Host the manifest on a public server.',
  'community.err.MANIFEST_UNREACHABLE':
    'We could not open your manifest: the server did not answer in time, returned an error or redirects too many times. Check that the URL opens without signing in, then try again.',
  'community.err.MANIFEST_NOT_JSON':
    'Your server returns a web page, not a JSON file. Check that the URL opens the manifest directly and is served as application/json.',
  'community.err.MANIFEST_TOO_LARGE':
    'Your manifest is larger than 64 KB. Remove what you do not need, such as long texts, and try again.',
  'community.err.MANIFEST_INVALID':
    'Your manifest has a mistake and does not follow the v3 format. Fix the field named below; the docs explain each one.',
  'community.err.TYPE_UNSUPPORTED':
    'NEXO only supports book addons. Add "book" to "types" in your manifest and declare at least one catalog of that type.',
  'community.err.ADULT_NOT_ALLOWED':
    'Adult-content addons cannot be published here. If yours is not one, remove "adult" from "behaviorHints".',
  'community.err.PROBE_FAILED':
    'Your manifest is fine, but your addon’s catalog did not answer. Check that your server is up and that the catalog routes or templates work.',
  'community.err.PROBE_EMPTY':
    'Your addon’s catalog answered with no books. Make it return at least one book and try again.',
  'community.err.ID_TAKEN':
    'Another published addon already uses that id. Change the "id" in your manifest to one that is yours alone.',
  'community.err.NAME_RESERVED':
    'That name belongs to a verified NEXO addon. Change the "name" in your manifest so people cannot mix them up.',
  'community.err.URL_TAKEN':
    'This URL is already published. If it is yours, open its page and use your manage key to edit it.',
  'community.err.REMOVED':
    'A maintainer removed this addon, and it cannot come back by itself. Write to us on GitHub if you think it was a mistake.',
  'community.err.FIELDS_INVALID':
    'Some form data is not valid. Check the marked fields and try again.',
  'community.err.CAPTCHA_FAILED':
    'We could not confirm that you are a person. Do the verification again and publish once more.',
  'community.err.RATE_LIMITED':
    'You have made too many attempts in a row. Wait a few minutes and try again.',
  'community.err.NOT_FOUND':
    'We could not find that addon. It may have been withdrawn already; check the link.',
  'community.err.MANAGE_KEY_INVALID':
    'That manage key is not right. Paste it whole, exactly as it was shown when you published, with no spaces.',
  'community.err.SUBMISSIONS_DISABLED':
    'Publishing is not available right now. Try again later or use the GitHub form.',
  'community.err.INTERNAL':
    'Something failed on our side. Try again in a while; if it keeps happening, use the GitHub form.',
  'community.err.NETWORK': 'We could not reach the service. Check your connection and try again.',
  'community.problem.author': 'Write your name or your team’s.',
  'community.problem.license': 'Write the license of the books.',
  'community.problem.description': 'Write a description in at least one language.',
  'community.problem.category': 'Choose a category.',
  'community.problem.languages': 'Choose at least one language.',
  'community.problem.tooLong': 'At most {{max}} characters.',
  'community.problem.mixed': '“Several languages” goes alone: uncheck the others.',
  'community.problem.server': 'Check this field.',
  'community.fallbackNoJs':
    'Publishing from this page needs JavaScript. Meanwhile you can send your addon with the GitHub form, which works without it.',
  'community.fallbackUnavailable':
    'Publishing from this page is not available right now. Try again later or send your addon with the GitHub form.',
  'community.otherWay': 'Prefer another way? Use the GitHub form',
  'community.urlLabel': 'Your manifest URL',
  'community.urlHint': 'It starts with https:// and opens the JSON file directly.',
  'community.urlRequired': 'Paste the URL of your manifest.',
  'community.check': 'Check',
  'community.checking': 'Checking…',
  'community.checkingStatus': 'Checking your addon. It can take a few seconds.',
  'community.resultTitle': 'Your addon passed the checks',
  'community.proof': 'Your addon answered with: {{titles}}',
  'community.proofNone':
    'Your manifest is valid. This addon has no catalog to test, so there are no sample titles to show.',
  'community.fromManifest': 'Read from your manifest',
  'community.factName': 'Name',
  'community.factVersion': 'Version',
  'community.factLicense': 'License',
  'community.authorLabel': 'Author or owner',
  'community.licenseLabel': 'License of the books',
  'community.licenseHint': 'Your manifest does not declare one. Write it here.',
  'community.descEsLabel': 'Description in Spanish',
  'community.descEnLabel': 'Description in English',
  'community.descHint': 'Write at least one of the two. One or two sentences.',
  'community.counter': '{{n}} of {{max}}',
  'community.categoryLabel': 'Category',
  'community.categoryPlaceholder': 'Choose a category',
  'community.languagesLabel': 'Languages of the books',
  'community.languagesHint': 'Choose one to three, or “Several languages” on its own.',
  'community.previewTitle': 'How it will look in the catalog',
  'community.responsibility':
    'I am the author of this addon or have permission to publish it. What it points to is legal. I understand it is published at once, with no review by a person.',
  'community.responsibilityRequired': 'Check this box to publish.',
  'community.captchaLabel': 'Anti-spam check',
  'community.captchaRequired': 'Complete the check to publish.',
  'community.captchaLoading': 'Loading the check…',
  'community.captchaFailed': 'We could not load the check. Reload the page and try again.',
  'community.privacy':
    'To stop abuse, we keep a scrambled form of your IP address for 30 days, never the address itself.',
  'community.publish': 'Publish now',
  'community.publishing': 'Publishing…',
  'community.doneTitle': 'Your addon is published',
  'community.doneSub': 'It is in the catalog now, marked “Community · unreviewed”.',
  'community.doneLink': 'See your addon’s page',
  'community.keyTitle': 'Your manage key',
  'community.keyWarn':
    'Save it now. It is shown only this once and cannot be recovered. Without it you cannot edit or withdraw your addon.',
  'community.keyCopied': 'Key copied',
  'community.d.loading': 'Loading the addon…',
  'community.d.notFoundTitle': 'We could not find this addon',
  'community.d.notFoundSub': 'Its author may have withdrawn it, or the link may be incomplete.',
  'community.d.errorTitle': 'We could not load the addon',
  'community.d.errorSub': 'Try again in a moment.',
  'community.d.backCatalog': 'Back to the catalog',
  'community.d.noticeTitle': 'Nobody on the NEXO team has reviewed this addon',
  'community.d.noticeSub':
    'It runs on its author’s server, not ours. Install it only if you trust whoever published it.',
  'community.d.configTitle': 'It must be configured before you use it',
  'community.d.configSub':
    'This addon needs some settings, such as an account or a key, before it works.',
  'community.d.configLink': 'Open its settings page',
  'community.d.installTitle': 'Install it in NEXO',
  'community.d.version': 'Version',
  'community.d.published': 'Published',
  'community.d.updated': 'Updated',
  'community.d.checked': 'Last check',
  'community.d.report': 'Report this addon',
  'community.d.reportTitle': 'Report this addon',
  'community.d.reportReason': 'What is wrong?',
  'community.d.reason.illegal': 'It points to illegal content',
  'community.d.reason.impersonation': 'It impersonates another addon or a person',
  'community.d.reason.malicious': 'It is harmful or misleading',
  'community.d.reason.broken': 'It does not work',
  'community.d.reason.other': 'Something else',
  'community.d.reasonRequired': 'Choose a reason.',
  'community.d.noteLabel': 'Tell us more (optional)',
  'community.d.reportSend': 'Send report',
  'community.d.reportSending': 'Sending…',
  'community.d.reportThanks':
    'Thank you, we got your report. When several people report the same addon, it is hidden until a person looks at it.',
  'community.m.summary': 'Manage (for its author only)',
  'community.m.keyLabel': 'Manage key',
  'community.m.keyHint': 'The one shown when you published. This page does not store it.',
  'community.m.keyRequired': 'Paste your manage key.',
  'community.m.edit': 'Edit details',
  'community.m.save': 'Save changes',
  'community.m.saving': 'Saving…',
  'community.m.saved': 'Changes saved.',
  'community.m.withdraw': 'Withdraw the addon',
  'community.m.confirmTitle': 'Are you sure you want to withdraw it?',
  'community.m.confirmSub':
    'It leaves the catalog right now and its URL is freed. This cannot be undone.',
  'community.m.confirmYes': 'Yes, withdraw it',
  'community.m.confirmNo': 'Cancel',
  'community.m.withdrawing': 'Withdrawing…',
  'community.m.withdrawn': 'Your addon has been withdrawn from the catalog.',
  'community.groupReviewed': 'Reviewed by the team',
  'submit.nextDailyTitle': 'It is checked again every day',
  'submit.nextDailySub':
    'Each day we open your manifest again. If you publish a new version, it shows up in the catalog by itself.',
  'submit.nextDownTitle': 'If it stops answering',
  'submit.nextDownSub':
    'After 7 days without an answer, it is taken off the list. It comes back on its own as soon as it answers again.',
  'submit.nextReportTitle': 'If people report it',
  'submit.nextReportSub': 'After several reports it is hidden until a maintainer looks at it.',
} as const;
