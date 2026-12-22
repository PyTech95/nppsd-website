/* What the admin panel shows for each content file: labels, help text and field types.
   Field types: text, textarea, url, image, video, file, select, date, number, strings (one per line),
   group (fields inside), list (repeatable items), icon, pin (map position). */
(function () {
  const seo = { key: 'seo', label: 'Google & sharing', type: 'group', collapsed: true, help: 'The title and description Google shows, and the picture used when the page is shared on WhatsApp or LinkedIn.', fields: [
    { key: 'title', label: 'Page title (browser tab and Google)', type: 'text', max: 70 },
    { key: 'description', label: 'Description for Google', type: 'textarea', max: 170 },
    { key: 'image', label: 'Sharing picture', type: 'image', optional: true },
  ] };
  const banner = (video) => ({ key: 'banner', label: 'Top banner', type: 'group', fields: [
    { key: 'crumb', label: 'Page name (small, after "Home /")', type: 'text' },
    { key: 'title', label: 'Big heading, first line', type: 'text' },
    { key: 'titleBox', label: 'Big heading, second line (blue)', type: 'text' },
    { key: 'text', label: 'Text under the heading', type: 'textarea' },
    { key: 'image', label: 'Background photo', type: 'image', optional: true, help: 'Leave empty for a plain blue background.' },
  ].concat(video ? [
    { key: 'video', label: 'Background video (MP4)', type: 'video', optional: true, help: 'If a video is set, it is shown instead of the photo. Upload a short, small MP4 (under 10 MB). A "-720" version is used on phones if it exists.' },
    { key: 'poster', label: 'Video still (shown while the video loads)', type: 'image', optional: true },
  ] : []) });
  const heading = (k, label, extra = [], opts = {}) => ({ key: k, label, type: 'group', ...opts, fields: [
    { key: 'eyebrow', label: 'Small label above the heading', type: 'text' },
    { key: 'title', label: 'Heading (dark part)', type: 'text' },
    { key: 'titleLight', label: 'Heading (grey part)', type: 'text' },
  ].concat(extra) });
  const twoTone = [
    { key: 'title', label: 'Heading (dark part)', type: 'text' },
    { key: 'titleLight', label: 'Heading (grey part)', type: 'text' },
  ];
  const cta = { key: 'cta', label: 'Blue box at the bottom', type: 'group', fields: twoTone.concat([
    { key: 'text', label: 'Text', type: 'textarea' },
    { key: 'b1', label: 'First button', type: 'group', inline: true, fields: [{ key: 'label', label: 'Button text', type: 'text' }, { key: 'url', label: 'Opens', type: 'url' }] },
    { key: 'b2', label: 'Second button', type: 'group', inline: true, fields: [{ key: 'label', label: 'Button text', type: 'text' }, { key: 'url', label: 'Opens', type: 'url' }] },
  ]) };
  const flag = (label = 'Flag') => ({ key: 'flag', label, type: 'flag' });

  window.SCHEMA = {
    order: ['home', 'product', 'applications', 'about', 'partners', 'news', 'events', 'downloads', 'contact', 'clients', 'site'],
    files: {
      home: { title: 'Home page', page: '/', fields: [
        seo,
        { key: 'hero', label: 'Top video section', type: 'group', fields: [
          { key: 'kicker', label: 'Small label above the heading', type: 'text' },
          { key: 'title', label: 'Big heading (white part)', type: 'text' },
          { key: 'titleBlue', label: 'Big heading (blue part)', type: 'text' },
          { key: 'text', label: 'Text under the heading', type: 'textarea' },
          { key: 'button1', label: 'Blue button text (opens Contact)', type: 'text' },
          { key: 'button2', label: 'Second button text (opens LIS-02 page)', type: 'text' },
          { key: 'chips', label: 'Small facts under the buttons', type: 'list', itemLabel: 'Fact', summary: 'value', fields: [
            { key: 'value', label: 'Value', type: 'text' }, { key: 'label', label: 'Label', type: 'text' }] },
          { key: 'video', label: 'Background video (MP4)', type: 'video' },
          { key: 'videoMobile', label: 'Smaller video for phones (MP4)', type: 'video', optional: true },
          { key: 'poster', label: 'Video still (shown while it loads)', type: 'image' },
          { key: 'showDeviceOverlay', label: 'Show the LIS-02 screen animation on the video', type: 'checkbox', help: 'The animation is timed to the current hero video. Switch it off if you change the video.' },
        ] },
        { key: 'trust', label: 'Client logos band', type: 'group', inline: true, fields: [
          { key: 'eyebrow', label: 'Small label', type: 'text' },
          { key: 'bold', label: 'Big number and word (e.g. 800+ users)', type: 'text' }, { key: 'text', label: 'Rest of the line', type: 'text' }] },
        heading('realTest', 'Real test videos (Press. Read. Report.)', [
          { key: 'text', label: 'Text', type: 'textarea' },
          { key: 'video', label: 'Main video (MP4)', type: 'video' },
          { key: 'videoMobile', label: 'Main video, phone version (MP4)', type: 'video', optional: true },
          { key: 'poster', label: 'Main video still', type: 'image' },
          { key: 'videoBadge', label: 'Label on the main video', type: 'text' },
          { key: 'videoAlt', label: 'Description of the main video (for blind users and Google)', type: 'text' },
          { key: 'footage', label: 'Real footage video with sound (MP4)', type: 'video' },
          { key: 'footagePoster', label: 'Real footage still', type: 'image' },
          { key: 'footageCaption', label: 'Label on the real footage', type: 'text' },
          { key: 'footageAlt', label: 'Description of the real footage', type: 'text' },
          { key: 'soundHint', label: 'Sound button text', type: 'text' },
          { key: 'steps', label: 'The three steps', type: 'list', fixed: true, itemLabel: 'Step', summary: 'title', fields: [
            { key: 'title', label: 'Step name', type: 'text' }, { key: 'text', label: 'Step text', type: 'textarea' }] },
        ]),
        { key: 'why', label: 'Why the LIS-02 (tiles)', type: 'group', fields: [
          { key: 'eyebrow', label: 'Small label above the heading', type: 'text' },
          ...twoTone,
          { key: 'button', label: 'Button text (opens specifications)', type: 'text' },
          { key: 'wave', label: 'Dark tile: what it tests', type: 'group', fields: [
            { key: 'eyebrow', label: 'Small label', type: 'text' }, ...twoTone, { key: 'text', label: 'Text', type: 'textarea' },
            { key: 'objects', label: 'Things it tests', type: 'list', itemLabel: 'Item', summary: 'label', max: 6, fields: [
              { key: 'icon', label: 'Icon', type: 'icon', icons: ['pipe', 'valve', 'vessel', 'turbine', 'gear', 'machine'] }, { key: 'label', label: 'Name', type: 'text' }] }] },
          { key: 'live', label: 'Live screen tile', type: 'group', inline: true, fields: [{ key: 'eyebrow', label: 'Small label', type: 'text' }, { key: 'title', label: 'Heading', type: 'text' }] },
          { key: 'time', label: '"1 s" tile', type: 'group', fields: [{ key: 'value', label: 'Big number', type: 'text' }, { key: 'unit', label: 'Unit', type: 'text' }, { key: 'bold', label: 'Bold words', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }] },
          { key: 'weight', label: '"2 kg" tile', type: 'group', fields: [{ key: 'value', label: 'Big number', type: 'text' }, { key: 'unit', label: 'Unit', type: 'text' }, { key: 'bold', label: 'Bold words', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }, { key: 'image', label: 'Device photo (transparent PNG/WebP works best)', type: 'image' }, { key: 'imageAlt', label: 'Photo description', type: 'text' }] },
          { key: 'grades', label: '"1,200+" tile', type: 'group', fields: [{ key: 'value', label: 'Big number', type: 'text' }, { key: 'unit', label: 'Unit', type: 'text' }, { key: 'bold', label: 'Bold words', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }, { key: 'list', label: 'Grade names that scroll (one per line)', type: 'strings' }] },
          { key: 'specs', label: 'Spec strip', type: 'list', itemLabel: 'Spec', summary: 'value', max: 4, fields: [{ key: 'value', label: 'Value', type: 'text' }, { key: 'label', label: 'Label', type: 'text' }] },
        ] },
        heading('gallery', 'Photo gallery (Any shape. Any place.)', [
          { key: 'link', label: 'Link text (opens sample types)', type: 'text' },
          { key: 'items', label: 'Five photos', type: 'list', fixed: true, itemLabel: 'Photo', summary: 'title', fields: [
            { key: 'image', label: 'Photo', type: 'image' }, { key: 'title', label: 'Caption', type: 'text' }, { key: 'text', label: 'Small caption', type: 'text' }, { key: 'alt', label: 'Photo description', type: 'text' }] },
        ]),
        heading('compare', 'LIBS vs XRF table', [
          { key: 'text', label: 'Text', type: 'textarea' },
          { key: 'button', label: 'Button text', type: 'text' },
          { key: 'colFeature', label: 'First column heading', type: 'text' },
          { key: 'colUs', label: 'Our column heading', type: 'text' },
          { key: 'colThem', label: 'Other column heading', type: 'text' },
          { key: 'rows', label: 'Rows', type: 'list', itemLabel: 'Row', summary: 'feature', fields: [
            { key: 'feature', label: 'Feature', type: 'text' }, { key: 'us', label: 'LIS-02', type: 'text' }, { key: 'them', label: 'Handheld XRF', type: 'text' }] },
        ]),
        heading('industries', 'Industries cards', [{ key: 'link', label: 'Link text', type: 'text', help: 'The cards themselves are edited under "Applications & industries".' }]),
        heading('global', 'Global presence (dark map section)', [
          { key: 'text', label: 'Text', type: 'textarea' },
          { key: 'stats', label: 'Numbers', type: 'list', itemLabel: 'Number', summary: 'value', fields: [
            { key: 'value', label: 'Number', type: 'text' }, { key: 'label', label: 'Label', type: 'text' }, { key: 'text', label: 'Small text', type: 'text' }] },
          { key: 'hq', label: 'Headquarters on the map', type: 'group', fields: [
            { key: 'title', label: 'Name', type: 'text' }, { key: 'line', label: 'Second line', type: 'text' }, { key: 'city', label: 'City', type: 'text' }, flag(), { key: 'pos', label: 'Place on the map', type: 'pin' }] },
          { key: 'hubs', label: 'Hubs on the map', type: 'list', itemLabel: 'Hub', summary: 'city', fields: [
            { key: 'city', label: 'City', type: 'text' }, { key: 'line', label: 'Second line', type: 'text' }, flag(),
            { key: 'side', label: 'Label side', type: 'select', options: [['r', 'Right of the dot'], ['l', 'Left of the dot']] },
            { key: 'pos', label: 'Place on the map', type: 'pin' }] },
        ]),
        heading('quotes', 'Client quotes', [
          { key: 'items', label: 'Quotes', type: 'list', itemLabel: 'Quote', summary: 'name', fields: [
            { key: 'text', label: 'Quote', type: 'textarea' }, { key: 'name', label: 'Name', type: 'text' }, { key: 'role', label: 'Role and company', type: 'text' }] },
        ]),
        heading('events', 'Events strip', [
          { key: 'link', label: 'Link text', type: 'text' },
          { key: 'count', label: 'How many upcoming events to show', type: 'number', min: 1, max: 8, help: 'The events themselves are edited under "Events".' },
        ]),
        heading('cta', 'Blue box at the bottom (demo + Make in India)', [
          { key: 'text', label: 'Text', type: 'textarea' },
          { key: 'button', label: 'White button text', type: 'text' },
          { key: 'callLabel', label: 'Word before the phone number', type: 'text' },
          { key: 'certs', label: 'Certificates (one per line)', type: 'strings' },
          { key: 'miiTitle', label: 'Make in India card: heading', type: 'text' },
          { key: 'miiText', label: 'Make in India card: text', type: 'text' },
          { key: 'miiPoints', label: 'Make in India card: points (one per line)', type: 'strings' },
        ]),
      ] },

      product: { title: 'LIS-02 page', page: '/portable-libs-spectrometer/', fields: [
        seo, banner(true),
        { key: 'overview', label: 'Overview', type: 'group', fields: [
          { key: 'badge', label: 'Small badge', type: 'text' }, ...twoTone, { key: 'text', label: 'Text', type: 'textarea' },
          { key: 'button1', label: 'First button (opens Contact)', type: 'text' }, { key: 'button2', label: 'Second button (opens Downloads)', type: 'text' },
          { key: 'image', label: 'Photo', type: 'image' }, { key: 'imageAlt', label: 'Photo description', type: 'text' }] },
        { key: 'bases', label: 'Metal bases', type: 'group', fields: twoTone.concat([{ key: 'text', label: 'Text', type: 'text' },
          { key: 'items', label: 'Bases', type: 'list', itemLabel: 'Base', summary: 'symbol', fields: [{ key: 'symbol', label: 'Symbol', type: 'text' }, { key: 'name', label: 'Name', type: 'text' }] }]) },
        heading('how', 'How LIBS works', [{ key: 'steps', label: 'Steps', type: 'list', itemLabel: 'Step', summary: 'title', fields: [{ key: 'title', label: 'Step name', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }] }]),
        heading('specs', 'Specifications', [{ key: 'items', label: 'Specifications', type: 'list', itemLabel: 'Spec', summary: 'label', fields: [
          { key: 'label', label: 'Name', type: 'text' }, { key: 'value', label: 'Value (blue)', type: 'text' }, { key: 'text', label: 'Explanation', type: 'textarea' }] }]),
        heading('elements', 'Detected elements', [{ key: 'text', label: 'Text', type: 'text' },
          { key: 'list', label: 'Element symbols, separated by spaces', type: 'text' }, { key: 'highlight', label: 'Symbols to highlight in blue', type: 'text' }]),
        heading('package', 'Delivery package', [{ key: 'text', label: 'Text', type: 'text' },
          { key: 'items', label: 'What is in the box', type: 'list', itemLabel: 'Item', summary: 'title', fields: [{ key: 'title', label: 'Name', type: 'text' }, { key: 'text', label: 'Text', type: 'text' }] }]),
        heading('faq', 'Questions and answers', [{ key: 'button', label: 'Button text', type: 'text' },
          { key: 'items', label: 'Questions', type: 'list', itemLabel: 'Question', summary: 'q', fields: [{ key: 'q', label: 'Question', type: 'text' }, { key: 'a', label: 'Answer', type: 'textarea' }] }]),
        cta,
        { key: 'productName', label: 'Product name (for Google)', type: 'text' },
        { key: 'productDescription', label: 'Product description (for Google)', type: 'textarea' },
      ] },

      applications: { title: 'Applications & industries', page: '/applications/', fields: [
        seo, banner(false),
        { key: 'industries', label: 'Industries', type: 'list', itemLabel: 'Industry', summary: 'name', help: 'Each industry appears on the Applications page and as a card on the Home page. Use different photos for the two places.', fields: [
          { key: 'name', label: 'Industry name', type: 'text' },
          { key: 'slug', label: 'Web address part (no spaces)', type: 'text', help: 'Used in links such as /applications/#steel. Change only if you know why.' },
          { key: 'text', label: 'Text on the Applications page', type: 'textarea' },
          { key: 'bullets', label: 'Points (one per line)', type: 'strings' },
          { key: 'image', label: 'Photo on the Applications page', type: 'image' },
          { key: 'homeText', label: 'Short text on the Home card', type: 'text' },
          { key: 'homeImage', label: 'Photo on the Home card', type: 'image' }] },
        { key: 'sectorWord', label: 'Grey word after each industry name', type: 'text' },
        { key: 'sectorButton', label: 'Button text under each industry', type: 'text' },
        heading('samples', 'Sample types', [{ key: 'text', label: 'Text', type: 'textarea' },
          { key: 'items', label: 'Sample cards', type: 'list', itemLabel: 'Sample', summary: 'title', fields: [
            { key: 'icon', label: 'Icon', type: 'icon', icons: ['pin', 'wire', 'weld', 'flat', 'pipe', 'valve', 'vessel', 'turbine', 'gear', 'machine'] },
            { key: 'title', label: 'Name', type: 'text' }, { key: 'spec', label: 'Bold line', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }] }]),
        cta,
      ] },

      about: { title: 'About us', page: '/about-us/', fields: [
        seo, banner(false),
        heading('story', 'Our story', [{ key: 'lead', label: 'First paragraph (larger)', type: 'textarea' }, { key: 'paragraphs', label: 'More paragraphs', type: 'paragraphs' }]),
        { key: 'mission', label: 'Mission, vision and video', type: 'group', fields: twoTone.concat([
          { key: 'missionLabel', label: 'Mission label', type: 'text' }, { key: 'mission', label: 'Mission', type: 'textarea' },
          { key: 'visionLabel', label: 'Vision label', type: 'text' }, { key: 'vision', label: 'Vision', type: 'textarea' },
          { key: 'youtube', label: 'YouTube video link', type: 'url', help: 'Paste the YouTube link, for example https://www.youtube.com/watch?v=lfyqTQHSbNA' },
          { key: 'videoTitle', label: 'Video title', type: 'text' }]) },
        { key: 'founder', label: 'Founder', type: 'group', fields: [
          { key: 'eyebrow', label: 'Small label', type: 'text' }, { key: 'name', label: 'Name (dark part)', type: 'text' }, { key: 'nameLight', label: 'Name (grey part)', type: 'text' },
          { key: 'text', label: 'Text', type: 'textarea' }, { key: 'photo', label: 'Photo (optional)', type: 'image', optional: true }, { key: 'initials', label: 'Initials (shown when there is no photo)', type: 'text' }] },
        heading('whys', 'Reasons to choose NPPSD', [{ key: 'items', label: 'Reasons', type: 'list', itemLabel: 'Reason', summary: 'title', fields: [{ key: 'title', label: 'Heading', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }] }]),
        heading('milestones', 'Milestones', [{ key: 'items', label: 'Milestones', type: 'list', itemLabel: 'Milestone', summary: 'year', fields: [{ key: 'year', label: 'Year', type: 'text' }, { key: 'title', label: 'Heading', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }] }]),
        cta,
      ] },

      partners: { title: 'Channel partners', page: '/channel-partners/', fields: [
        seo, banner(false),
        heading('head', 'Section heading', [{ key: 'text', label: 'Text', type: 'textarea' }]),
        { key: 'partners', label: 'Partners and offices', type: 'list', itemLabel: 'Partner', summary: 'country', help: 'Each one gets a card and a pin on the map.', fields: [
          { key: 'country', label: 'Country', type: 'text' }, { key: 'city', label: 'City', type: 'text' }, flag(),
          { key: 'region', label: 'Region tab', type: 'select', optionsFrom: 'regions' },
          { key: 'kind', label: 'Type (small label)', type: 'text', help: 'For example: Channel partner, Service hub, Authorised distributor' },
          { key: 'name', label: 'Company name', type: 'text' },
          { key: 'details', label: 'Contact details', type: 'list', itemLabel: 'Detail', summary: 'label', help: 'Leave empty to show "details will be published shortly".', fields: [
            { key: 'label', label: 'Label', type: 'text', help: 'Website, Email, Phone, Address…' }, { key: 'value', label: 'Shown text', type: 'text' },
            { key: 'link', label: 'Link (optional)', type: 'url', help: 'https://… for a website, mailto:name@company.com for email, tel:+91… for phone' }] },
          { key: 'pos', label: 'Place on the map', type: 'pin' }] },
        { key: 'regions', label: 'Region tabs', type: 'list', itemLabel: 'Region', summary: 'label', fields: [
          { key: 'label', label: 'Tab name', type: 'text' }, { key: 'key', label: 'Short code (no spaces)', type: 'text' }] },
        { key: 'allLabel', label: 'Name of the "all" tab', type: 'text' },
        { key: 'soonText', label: 'Text when a partner has no details yet', type: 'text' },
        { key: 'introLink', label: 'Link text when a partner has no details yet', type: 'text' },
        { key: 'join', label: '"Become a partner" card', type: 'group', fields: [
          { key: 'label', label: 'Top line', type: 'text' }, { key: 'sub', label: 'Small line', type: 'text' }, { key: 'title', label: 'Heading', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }, { key: 'link', label: 'Link text', type: 'text' }] },
        cta,
      ] },

      news: { title: 'News', page: '/news/', fields: [
        seo, banner(false),
        { key: 'items', label: 'News items', type: 'list', itemLabel: 'News item', summary: 'title', addFirst: true, help: 'New items are added at the top.', fields: [
          { key: 'title', label: 'Headline', type: 'text' },
          { key: 'date', label: 'Date (as shown)', type: 'text', help: 'For example 18 Jun 2025' },
          { key: 'type', label: 'Filter group', type: 'select', optionsFrom: 'filters' },
          { key: 'kind', label: 'Small label', type: 'text', help: 'For example Press release, Event' },
          { key: 'text', label: 'Short text', type: 'textarea' },
          { key: 'tag', label: 'Tag at the bottom', type: 'text' },
          { key: 'image', label: 'Photo', type: 'image', optional: true, help: 'If there is no photo, a blue card with the flag is shown.' },
          { key: 'fit', label: 'Photo fit', type: 'select', options: [['cover', 'Fill the box (crop)'], ['contain', 'Show the whole photo']] },
          { key: 'flag', label: 'Flag (when there is no photo)', type: 'flag', optional: true }] },
        { key: 'filters', label: 'Filter buttons', type: 'list', itemLabel: 'Filter', summary: 'label', fields: [{ key: 'label', label: 'Button text', type: 'text' }, { key: 'key', label: 'Short code (no spaces)', type: 'text' }] },
      ] },

      events: { title: 'Events', page: '/events/', fields: [
        seo, banner(false),
        { key: 'events', label: 'Upcoming events', type: 'list', itemLabel: 'Event', summary: 'name', help: 'Events move to "Where we have been" automatically after their end date. Keep them in date order.', fields: [
          { key: 'name', label: 'Event name', type: 'text' },
          { key: 'start', label: 'Start date', type: 'date', optional: true },
          { key: 'end', label: 'End date', type: 'date', optional: true },
          { key: 'when', label: 'Date text when dates are not known yet', type: 'text', help: 'For example: 2027 · dates TBA' },
          { key: 'city', label: 'City', type: 'text' }, { key: 'country', label: 'Country', type: 'text' }, flag(),
          { key: 'venue', label: 'Venue', type: 'text' },
          { key: 'region', label: 'Region filter', type: 'select', optionsFrom: 'regions' },
          { key: 'stand', label: 'Stand / hall', type: 'text' },
          { key: 'tags', label: 'Tags (one per line)', type: 'strings' },
          { key: 'text', label: 'Text', type: 'textarea' },
          { key: 'utcOffset', label: 'Time zone for the countdown', type: 'select', options: [['+05:30', 'India (+05:30)'], ['+04:00', 'UAE (+04:00)'], ['+03:00', 'Russia, Moscow (+03:00)'], ['+01:00', 'Germany, winter (+01:00)'], ['+02:00', 'Germany summer / South Africa (+02:00)'], ['+08:00', 'Singapore (+08:00)'], ['+00:00', 'UK, winter (+00:00)']] },
          { key: 'slug', label: 'Web address part (no spaces)', type: 'text', optional: true, help: 'Leave empty to make it from the name.' }] },
        { key: 'nextUpLabel', label: 'Label above the next event', type: 'text' },
        heading('calendar', 'Calendar heading', [{ key: 'text', label: 'Text', type: 'textarea' }]),
        { key: 'regions', label: 'Region filter buttons', type: 'list', itemLabel: 'Region', summary: 'label', fields: [{ key: 'label', label: 'Button text', type: 'text' }, { key: 'key', label: 'Short code (no spaces)', type: 'text' }] },
        { key: 'allLabel', label: 'Name of the "all" button', type: 'text' },
        heading('expect', 'At our stand', [{ key: 'items', label: 'Points', type: 'list', itemLabel: 'Point', summary: 'title', fields: [{ key: 'title', label: 'Heading', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }] }]),
        heading('past', 'Past shows', [{ key: 'items', label: 'Older shows (added by hand)', type: 'list', itemLabel: 'Show', summary: 'name', fields: [
          { key: 'name', label: 'Name', type: 'text' }, { key: 'place', label: 'City, country', type: 'text' }, flag(), { key: 'date', label: 'Date text', type: 'text' }, { key: 'stand', label: 'Stand / hall', type: 'text' }, { key: 'text', label: 'Text', type: 'textarea' }] }]),
        cta,
      ] },

      downloads: { title: 'Downloads', page: '/download/', fields: [
        seo, banner(false),
        { key: 'items', label: 'Documents', type: 'list', itemLabel: 'Document', summary: 'title', help: 'Upload a PDF to make it downloadable. Without a file, visitors get a "Request by email" button.', fields: [
          { key: 'title', label: 'Name', type: 'text' }, { key: 'kind', label: 'Type and size', type: 'text', help: 'For example: PDF document · 4.2 MB' },
          { key: 'text', label: 'Text', type: 'textarea' },
          { key: 'status', label: 'Status', type: 'select', options: [['Available', 'Available'], ['On request', 'On request']] },
          { key: 'file', label: 'File (PDF, XLSX…)', type: 'file', optional: true }] },
        { key: 'requestButton', label: '"Request" button text', type: 'text' },
        { key: 'downloadButton', label: '"Download" button text', type: 'text' },
        cta,
      ] },

      contact: { title: 'Contact page', page: '/contact-us/', fields: [
        seo, banner(false),
        { key: 'form', label: 'Enquiry form', type: 'group', fields: [
          { key: 'eyebrow', label: 'Small label', type: 'text' }, ...twoTone,
          { key: 'industries', label: 'Industry choices (one per line)', type: 'strings' },
          { key: 'consent', label: 'Small note under the form', type: 'text' }, { key: 'button', label: 'Send button text', type: 'text' },
          { key: 'thanks', label: 'Thank-you message', type: 'text' }, { key: 'thanksText', label: 'Thank-you second line', type: 'text' }] },
        { key: 'info', label: 'Office box', type: 'group', fields: [
          { key: 'title', label: 'Heading', type: 'text' }, { key: 'callLabel', label: 'Phone label', type: 'text' }, { key: 'mailLabel', label: 'Email label', type: 'text' },
          { key: 'addressLabel', label: 'Address label', type: 'text' }, { key: 'hoursLabel', label: 'Hours label', type: 'text' }] },
      ] },

      clients: { title: 'Client logos', page: '/', fields: [
        { key: 'logos', label: 'Logos (scrolling strip on the Home page)', type: 'list', itemLabel: 'Logo', summary: 'name', grid: true, help: 'Use a PNG with a transparent background, in the brand’s original colours.', fields: [
          { key: 'image', label: 'Logo', type: 'image' }, { key: 'name', label: 'Company name', type: 'text' }] },
      ] },

      site: { title: 'Company details, menu & footer', page: '/', fields: [
        { key: 'phone', label: 'Phone', type: 'text' },
        { key: 'email', label: 'Email', type: 'text' },
        { key: 'hours', label: 'Working hours', type: 'text' },
        { key: 'addressShort', label: 'Short address (footer)', type: 'text' },
        { key: 'addressFull', label: 'Full address (contact page)', type: 'text' },
        { key: 'mapQuery', label: 'Address for the Google map', type: 'text' },
        { key: 'company', label: 'Company legal name', type: 'text' },
        { key: 'brand', label: 'Brand name', type: 'text' },
        { key: 'demoButton', label: '"Book a demo" button text', type: 'text' },
        { key: 'social', label: 'Social media links', type: 'group', fields: [
          { key: 'youtube', label: 'YouTube', type: 'url', optional: true }, { key: 'facebook', label: 'Facebook', type: 'url', optional: true },
          { key: 'instagram', label: 'Instagram', type: 'url', optional: true }, { key: 'linkedin', label: 'LinkedIn', type: 'url', optional: true }] },
        { key: 'nav', label: 'Main menu', type: 'list', itemLabel: 'Menu item', summary: 'label', fields: [{ key: 'label', label: 'Text', type: 'text' }, { key: 'url', label: 'Opens', type: 'url' }] },
        { key: 'certs', label: 'Certificates in the footer (one per line)', type: 'strings' },
        { key: 'footer', label: 'Footer', type: 'group', fields: [
          { key: 'blurb', label: 'Text under the logo', type: 'textarea' }, { key: 'madeIn', label: 'India badge text', type: 'text' },
          { key: 'callLabel', label: 'Phone card label', type: 'text' }, { key: 'mailLabel', label: 'Email card label', type: 'text' }, { key: 'visitLabel', label: 'Address card label', type: 'text' },
          { key: 'demoTitle', label: 'Demo box heading', type: 'text' }, { key: 'demoText', label: 'Demo box text', type: 'text' },
          { key: 'columns', label: 'Link columns', type: 'list', itemLabel: 'Column', summary: 'title', fields: [
            { key: 'title', label: 'Column heading', type: 'text' },
            { key: 'links', label: 'Links', type: 'list', itemLabel: 'Link', summary: 'label', fields: [{ key: 'label', label: 'Text', type: 'text' }, { key: 'url', label: 'Opens', type: 'url' }] }] }] },
        { key: 'address', label: 'Postal address (for Google)', type: 'group', collapsed: true, fields: [
          { key: 'street', label: 'Street', type: 'text' }, { key: 'city', label: 'City', type: 'text' }, { key: 'region', label: 'State', type: 'text' }, { key: 'postcode', label: 'PIN code', type: 'text' }, { key: 'country', label: 'Country code', type: 'text' }] },
        { key: 'siteUrl', label: 'Website address', type: 'url', help: 'Change this when the site moves to www.nppsd.co.in.' },
      ] },
    },
  };
})();
