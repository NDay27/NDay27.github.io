// Words and media for the scenes. Prices never live here: see store.js.
// Ad copy and answers are the ones in the Dec 7 deck, which Nolan approved.

export const ADS = [
  { id: 'guess', kind: 'Guessing game', text: 'Pop quiz, Morton 🃏 Three boxes on our wall. Which one would you rip first: 1, 2 or 3? Most votes gets opened live in the shop. 142 S Main St.', why: 'Everyone has a guess. Guessing games pull hundreds of comments, and comments make Meta show the ad to more people.' },
  { id: 'giveaway', kind: 'Giveaway', text: 'Giveaway 🎁 Win something off this shelf. Comment the item you want. Winner drawn in the shop. Rules in the comments. Not sponsored by or associated with Meta.', why: 'The strongest comment pull there is. Winner has to come in to pick it up.' },
  { id: 'rip', kind: 'Debate', text: 'You pull a hobby box off our wall. Be honest: rip it on the spot or keep it sealed? Tell us in the comments.', why: 'Collectors argue about this for fun. Arguments are free reach.' },
  { id: 'attic', kind: 'We buy collections', text: 'That shoebox in the closet? We buy football, basketball, baseball and Pokémon collections. Bring it by Rabbit\'s for an offer.', why: 'Reaches people who aren\'t collectors yet, and brings in inventory.' },
  { id: 'psa', kind: 'Grading help', text: 'Before you sell that card raw, find out if it could grade. We help with PSA submissions at Rabbit\'s on Main St.', why: 'Gives people a reason to walk in with a card in hand.' },
  { id: 'rate', kind: 'Rate it', text: 'Morton has a real card shop. Wax wall, singles, binders and a table to open packs. Rate our card table 1–10.', why: 'People love to score things. Easy comment, shows off the shop.' },
  { id: 'bears', kind: 'Local pride', text: 'Bears fans only. Name a better 51. We\'ll wait. Then come argue about it at the counter.', why: 'Bears country. Everyone has an answer, and half of them are wrong.' },
  { id: 'twenty', kind: 'Budget question', text: '$20 and 10 minutes in a card shop. Packs, singles or supplies? What are you grabbing?', why: 'Tells new people they don\'t need big money to come in.' },
];

export const VIDEOS = [
  { id: 'walkin', src: 'a/v/walkin-reel.mp4', poster: 'a/v/walkin-reel.jpg', name: 'Walk-in reel', len: '18 seconds', line: 'Slow camera moves through your shop, ending on a comment question.' },
  { id: 'hook', src: 'a/v/hook-reel.mp4', poster: 'a/v/hook-reel.jpg', name: 'Grail card reel', len: '17 seconds', line: 'Your photos, quick cuts, ends on "What\'s your grail card? Comment it."' },
];

// The website's walk-in film, every second frame of the 198 on the site.
export const FILM = {
  frames: 99,
  src: (i) => `a/film/${String(i).padStart(3, '0')}.webp`,
  stops: [
    { t: 'Main Street', l: 'Find the bunny in the window. 142 S Main St.', n: 11 },
    { t: 'The Case', l: 'Graded slabs under glass. Ask to see any card.', n: 12 },
    { t: 'The Wall of Wax', l: 'Hobby boxes and blasters, priced and on the shelf.', n: 12 },
    { t: 'The Binders', l: 'Singles to dig through. Bring your want list.', n: 11 },
    { t: 'Collectibles', l: 'Up on the top shelves, past the boxes.', n: 7 },
    { t: 'The Pegboard', l: 'Hanging packs and grab-and-go for the ride home.', n: 11 },
    { t: 'Supplies', l: 'Storage boxes and the gear to keep cards safe.', n: 11 },
    { t: 'The Table', l: 'Pull up a stool and rip one.', n: 12 },
    { t: 'The Counter', l: 'Buy, sell or trade, right here.', n: 12 },
  ],
};

export const SITE_SHOTS = [
  { src: 'a/site/site-v2-desk.webp', alt: 'The Rabbit\'s website on a laptop: the walk-in film' },
  { src: 'a/site/site-v2-desk2.webp', alt: 'The Rabbit\'s website on a laptop: another section' },
];

export const FAQ = [
  { q: 'Do you promise more customers?', a: 'No one honest can. We promise the work, fresh ads, and real numbers every week. If it isn\'t working by day 30, we change it or you stop.' },
  { q: 'How much ad money do I need?', a: 'About $10 to $20 a day is enough to learn what works around Morton. You set it and can lower it any day.' },
  { q: 'I boosted a post once and nothing happened.', a: 'A boost shows one post to whoever. This picks who sees it, tests several ads, keeps the winners and gives people a reason to comment and come in.' },
  { q: 'Who owns the Facebook Page, ad account and website?', a: 'You do. We\'re added as a partner and you can remove us any time. The website address is in your name.' },
  { q: 'What about the giveaway?', a: 'Only if you want one. You pick the prize (like one box off the wall), the date and the rules. We write the post and the official rules. No tagging or sharing to enter.' },
  { q: 'How fast does this start?', a: 'First ads ready within 3 working days of getting partner access. Meta reviews new ads, usually within a day.' },
];

// Real shop photos for the 3D gallery (the owner's Google listing photos).
export const PHOTOS = ['counter', 'table', 'binders', 'boxes', 'pegboard', 'supplies', 'register'].map((n) => `a/p/${n}-600.webp`);

// The same photos as labeled cards for the 3D layer.
export const CARDS = [
  { n: 'counter', label: 'The Counter' }, { n: 'table', label: 'The Table' }, { n: 'binders', label: 'The Binders' },
  { n: 'boxes', label: 'Wall of Wax' }, { n: 'pegboard', label: 'The Pegboard' }, { n: 'supplies', label: 'Supplies' },
  { n: 'register', label: 'The Register' },
].map((c) => ({ ...c, src: `a/p/${c.n}-600.webp` }));

// Today vs. with us. Every "with" line restates a promise the deck already makes.
export const FLIPS = [
  { today: 'Google shows "Add website" on your listing.', with: 'Your Google listing links to your own website, so searches land on your page.' },
  { today: 'No ads running on Facebook or Instagram.', with: 'New ads every month, shown to people within about 25 miles of Morton who like sports cards, Pokémon and local teams.' },
  { today: 'New faces mostly from walk-by and word of mouth.', with: 'Every ad asks collectors a question they can\'t help answering, so people nearby comment and come in.' },
  { today: 'No easy way to see what brings people in.', with: 'A short text every week: spent, clicks, messages, best ad.' },
];

export const STEPS = [
  { t: 'You say yes and add us', l: 'Add Nolan Day Studio as a partner on your Facebook Page and ad account. You still own both. Takes about 10 minutes.' },
  { t: 'We make the ads', l: 'From your photos and what\'s new in the shop. You OK every ad before it runs.' },
  { t: 'Meta shows them nearby', l: 'To people within about 25 miles of Morton who like sports cards, Pokémon and local teams.' },
  { t: 'We tune it weekly', l: 'Answer comments, turn off the weak ads, make new ones. A short text every week: spent, clicks, messages, best ad.' },
];

export const YOU_DO = ['Pick a daily ad budget (you pay Meta directly)', 'OK the ads', 'Send a photo when something cool comes in'];
export const WE_DO = ['All the design, writing and video', 'Setup, targeting and the weekly check-ins', 'Reply to comments and messages within a day, if you want'];

export const VISUALS_LINE = 'How the visuals are made: we start from real photos of your shop and use AI tools to fix light and color and add slow camera motion. Nothing in the shop is made up.';

export const META_RULES = 'Comment games and giveaways are allowed on a business Page. We never ask people to tag friends or share to enter (Meta doesn\'t allow that), and every giveaway says it isn\'t run by Meta. You pick the prize and the rules.';

export const NEXT_STEPS = [
  { t: 'Today', l: 'Tell Nolan which plan and a daily budget. Pick a giveaway prize if you want one.' },
  { t: 'This week', l: 'Add us as a partner on Facebook. You OK the first ads. They go to Meta, with Meta\'s AI disclosure turned on in Ads Manager where it applies.' },
  { t: 'Week 1', l: 'First text with real numbers. Website goes live once you OK it.' },
];

export const SITE_FACTS = [
  { t: 'Shows up on Google', l: 'Linked from your Google listing, so searches land on your page, not "Add website".' },
  { t: 'Made for phones', l: 'Most people will open it from an ad on their phone. Call and directions are one tap.' },
  { t: 'Yours to keep', l: 'The address is in your name. We set it up, you own it.' },
];
