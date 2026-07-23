// usRatifyIt.copy.js — all student-facing PROSE for Ratify It! (scene-setting,
// briefings, endings, debriefs, vocab). Written by Claude Fable to the Common
// Standards §3 voice: 8th-grade content at a 5th-grade reading level, two
// mutually respectful campaign voices (spec §8, §11).
//
// The ANSWER KEY (worries, cards, verdicts, effects, feedback) lives in
// usRatifyIt.content.js — keep grading and prose in separate files so polish
// passes can never drift the key.

export const COPY = {
  tagline: 'Two sides. One Constitution. Nine states decide.',

  vocab: {
    ratify: 'To officially approve something, like the Constitution.',
    federal: 'About the national government, not the states.',
    'civil discourse': 'Arguing hard about ideas while still respecting the other side.',
    amendment: 'An official change made to the Constitution.',
  },

  sideCards: {
    federalist: {
      name: 'Federalist',
      motto: 'Publius',
      blurb: 'You believe thirteen states must stand as one strong union. Your essays, the Federalist Papers, are winning minds in every city. Now ride the circuit and get it ratified.',
    },
    antifederalist: {
      name: 'Anti-Federalist',
      motto: 'Where are your rights?',
      blurb: 'You read every page of the new plan and find no list of rights. So you fight beside Patrick Henry and George Mason. Your rule is firm: no ratification without written rights.',
    },
  },

  briefings: {
    federalist: 'It is fall 1787. The new Constitution needs nine of thirteen states to say yes. Your job: argue for yes, city by city, from Philadelphia on. Watch two meters: Convinced tracks crowd support, and Press tracks newspaper momentum.',
    antifederalist: 'It is fall 1787, and nine of thirteen states can make this Constitution law. You are not here just to say no. You demand written rights as the price of any yes. Watch two meters: Convinced tracks crowd support, and Press tracks newspaper momentum.',
  },

  stops: {
    federalist: [
      { event: 'Philadelphia, fall 1787. Market Street is packed, and merchants wave a fresh broadsheet at you. They all ask one thing: why replace the Articles at all?' },
      { event: "Winter 1788, Massachusetts. You step into a cold meetinghouse while snow piles up outside. The farmers inside, still angry after Shays' Rebellion, ask the loudest question yet: where are our rights?" },
      { event: "June 1788. You face the giants now, Virginia and New York, while Patrick Henry thunders. Mid-fight the news lands: New Hampshire's yes makes nine, and the Constitution is law." },
      { event: 'Summer 1788. One last crowd packs the square, and the presses wait for your words. This closing argument decides how history remembers your campaign.' },
    ],
    antifederalist: [
      { event: 'Philadelphia, fall 1787. On the same Market Street, merchants cheer the shiny new plan. You hold up the pages and ask: where are the rights written?' },
      { event: 'Winter 1788, Massachusetts. This is Shays country, where courts took farms and debt anger still burns. Your job: turn that hurt into one clear demand, rights in writing.' },
      { event: 'June 1788. Henry and Mason press Madison point by point, and mid-fight nine states ratify. Now it is all about leverage: what is your yes still worth?' },
      { event: 'Summer 1788. The deal is on the table: ratify now, in exchange for an ironclad promise of a bill of rights. One choice decides what your whole fight was for.' },
    ],
  },

  endings: {
    federalist: {
      ratified: {
        title: 'Ratified!',
        text: "You did it. Crowd by crowd, you turned doubt into yes, and New Hampshire's ninth vote makes the Constitution law. Be honest about the key move: the Massachusetts promise won the doubters. That promise comes due in 1791 as the Bill of Rights.",
      },
      narrow: {
        title: 'A Narrow Thing',
        text: 'It passes, barely. Virginia says yes by a sliver, and New York is almost as close. Do not feel bad: real history was exactly this close. A stronger closing argument would have sealed it clean.',
      },
      no: {
        title: 'The Convention Says No',
        text: 'This crowd was not convinced, and the vote goes against you. No shame in it: these were real fears, honestly held. In real history, one move won the doubters: the promise of a bill of rights. Run the circuit again and find it.',
      },
    },
    antifederalist: {
      ratified: {
        title: 'Ratified!',
        text: 'The deal lands. You did not stop the Constitution, and that was never the real win. You finished it. In 1791 your demands become the first ten amendments, the Bill of Rights.',
      },
      narrow: {
        title: 'A Narrow Thing',
        text: 'You pushed hard, but the promise was not nailed down as tight as it could be. History had holdouts too. North Carolina waited until 1789, and Rhode Island held out until May 1790. Both joined anyway, so spend your leverage before the doors close.',
      },
      no: {
        title: 'The Convention Says No',
        text: 'You refused every deal, and the Constitution became law without you. A pure no left rights unprotected and changed nothing. The winning move was leverage, not walls: trade your yes for rights in ink. Ride the circuit again and make the deal.',
      },
    },
  },

  debriefs: {
    federalist: 'Your paper war was real: Hamilton, Madison, and Jay wrote the Federalist Papers under the pen name Publius. The Massachusetts Compromise made the promise that unlocked the doubters: a bill of rights right after ratification. Madison first opposed a bill of rights, then became its chief advocate; it was ratified in 1791. Remember the real lesson: two sides argued hard, in public and in print. The country got a stronger charter because both did.',
    antifederalist: "Patrick Henry and George Mason led your fight, and it worked. Your Anti-Federalist essays answered Hamilton, Madison, and Jay's Federalist Papers, page for page. You did not stop the Constitution; you improved it. Your demands became the first ten amendments in 1791, the Bill of Rights. Their champion was Madison himself, the man who once opposed a bill of rights. Two sides argued hard, in public and in print, and the country got a stronger charter because both did.",
  },
};
