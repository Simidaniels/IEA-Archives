import type { StoryChapter } from "@/lib/types";

/**
 * "The Ninth Line" - the archive's central interactive investigation.
 * Chapters branch at the first decision and converge on a final choice with
 * three endings. Progress is stored locally by the explorer profile.
 */
export const storyChapters: StoryChapter[] = [
  {
    id: "ST-01",
    chapter: 1,
    title: "The Signal Arrives",
    setup: "An unidentified transmission is detected inside a restricted universe. It carries the I.E.A. internal identifier, which it should not know.",
    body: [
      "The signal arrives at 02:14 baseline time and repeats for nine minutes. It is narrow-band, structured, and entirely unlike Carrier Zero: no continuum map, no overlap warning, no coordinate. It contains one identifier and one word.",
      "The identifier is the agency's own. The word is 'again'. The Directorate convenes within the hour and, in a decision the archive records without explanation, grants a new recruit provisional authority over the first response.",
    ],
    choices: [
      {
        id: "investigate",
        label: "Investigate the source",
        description: "Trace the signal's origin before anyone else touches it.",
        reveals: [],
        nextChapterId: "ST-02",
      },
      {
        id: "quarantine",
        label: "Quarantine the affected universe",
        description: "Seal the reality first. Questions later.",
        reveals: [],
        nextChapterId: "ST-03",
      },
      {
        id: "communicate",
        label: "Attempt communication",
        description: "Answer the signal. It used our identifier; use its word.",
        reveals: [],
        nextChapterId: "ST-04",
      },
      {
        id: "team",
        label: "Send an exploration team",
        description: "Dispatch a crewed team through the nearest gateway.",
        reveals: [],
        nextChapterId: "ST-05",
      },
    ],
  },
  {
    id: "ST-02",
    chapter: 2,
    title: "The Source",
    setup: "You trace the signal to a relay that should not have power.",
    body: [
      "The relay is derelict, unregistered and cold. It has been emitting for nine minutes and for three hundred years, depending on which timestamp you trust. Commander Talv's voice on the channel is carefully neutral when he tells you the relay's identifier matches the file cited in his third denied recovery request.",
      "Intelligence Director Ilan arrives with a sealed folder and a sentence: \"Read it in order. Do not skip to the end. The end is not the point.\" The folder is stamped with an identifier you have seen only in redacted chronicles.",
    ],
    choices: [
      {
        id: "read",
        label: "Read the folder in order",
        description: "Follow Ilan's instruction, even when it becomes uncomfortable.",
        reveals: ["DSC-007"],
        nextChapterId: "ST-06",
      },
      {
        id: "end",
        label: "Read the end first",
        description: "You are a recruit, not a saint. Read the last page.",
        reveals: ["DSC-007"],
        nextChapterId: "ST-06",
      },
    ],
  },
  {
    id: "ST-03",
    chapter: 2,
    title: "The Quarantine",
    setup: "The seal is applied. The signal continues from inside it.",
    body: [
      "Quarantine procedure is exact and takes four hours. At hour five, the signal repeats from inside the sealed volume, which is technically impossible and administratively inconvenient. The containment officer suggests the seal may have been placed around the wrong universe.",
      "The Directorate asks you to choose whether the seal should be widened. Widening it would include the relay, the signal and, by one reading, the baseline itself. Director Varn's written note on the request consists of one word: 'Carefully.'",
    ],
    choices: [
      {
        id: "widen",
        label: "Widen the seal",
        description: "Contain the signal even at the cost of containing more than intended.",
        reveals: [],
        nextChapterId: "ST-06",
      },
      {
        id: "hold",
        label: "Hold the seal as placed",
        description: "Trust the original boundary. Find another explanation.",
        reveals: [],
        nextChapterId: "ST-06",
      },
    ],
  },
  {
    id: "ST-04",
    chapter: 2,
    title: "The Reply",
    setup: "You answer. The response is immediate and uses your name.",
    body: [
      "The reply is a single sentence: 'You are the ninth.' It is followed by a silence period that lasts exactly eleven minutes, the same duration as the Lumen treaty's closing silence. Veyra Solenne, listening, goes very still and says that this is not a coincidence she is willing to explain.",
      "The signal then transmits a document index - eight entries, all of which correspond to files in your own archive. The ninth entry is blank.",
    ],
    choices: [
      {
        id: "ninth",
        label: "Ask what the ninth entry is",
        description: "Transmit the question directly.",
        reveals: [],
        nextChapterId: "ST-06",
      },
      {
        id: "silence",
        label: "Observe the silence",
        description: "Say nothing for eleven minutes, as the Lumen would.",
        reveals: [],
        nextChapterId: "ST-06",
      },
    ],
  },
  {
    id: "ST-05",
    chapter: 2,
    title: "The Team",
    setup: "The team crosses. Only one returns, and they insist nothing happened.",
    body: [
      "Field Operative Corven leads four through the nearest stable gateway. Three do not return. Corven returns with no injuries, no memory of a crossing, and a sealed addendum already written in his own hand.",
      "He gives you the addendum. It is addressed to you by personnel number. The first line reads: 'If you are reading this, the archive has decided you are the ninth.' Ilan, behind you, says nothing at all.",
    ],
    choices: [
      {
        id: "open",
        label: "Open the addendum",
        description: "It is addressed to you. Read it.",
        reveals: [],
        nextChapterId: "ST-06",
      },
      {
        id: "return",
        label: "Return it sealed",
        description: "If the archive decided, let the archive explain.",
        reveals: [],
        nextChapterId: "ST-06",
      },
    ],
  },
  {
    id: "ST-06",
    chapter: 3,
    title: "The Predecessor",
    setup: "The convergence: the I.E.A. is not the first organisation to hold this identifier.",
    body: [
      "The evidence assembles into an uncomfortable shape. A predecessor agency held the same identifier, used the same protocols, contacted the Outer Council, and lost an expedition numbered 09. It did not vanish. It was succeeded - and the succession was recorded as a founding.",
      "The blank ninth index entry is the archive itself. Director Varn confirms this in a written statement, brief and unapologetic: 'The archive was opened to recruits because the eighth organisation did not and it ended. You are the ninth. The line is not a metaphor.'",
      "You are asked, as the first recruit of the ninth organisation, to decide what happens to the record.",
    ],
    choices: [
      {
        id: "keep",
        label: "Keep the archive as it is",
        description: "Continuity protects what has been learned. Open it slowly.",
        reveals: [],
        nextChapterId: "ST-07",
      },
      {
        id: "open-all",
        label: "Open the archive entirely",
        description: "If the cycle is caused by secrecy, end the secrecy.",
        reveals: [],
        nextChapterId: "ST-08",
      },
      {
        id: "answer",
        label: "Answer the signal with the truth",
        description: "Tell the source that the ninth knows it is the ninth.",
        reveals: [],
        nextChapterId: "ST-09",
      },
    ],
  },
  {
    id: "ST-07",
    chapter: 4,
    title: "Ending: The Archive Keeps",
    setup: "Continuity.",
    body: [
      "You keep the archive. The signal stops after you decline to answer. The Overlap holds for another cycle. The Directorate records your decision as prudent, and the ninth organisation continues to be the ninth organisation, which is the best that can be said and the worst that can be said.",
      "In the margin of your decision record, in your own hand, appears a sentence you do not remember writing: 'The tenth will read this.'",
    ],
    choices: [],
  },
  {
    id: "ST-08",
    chapter: 4,
    title: "Ending: The Door Opens",
    setup: "Disclosure.",
    body: [
      "You open the archive. The response is immediate: the Outer Council transmits its full register, the Sovereign Collective withdraws its fleet, and the signal stops. Po Meridian notes that none of these parties have ever responded to anything so quickly, and that the speed is the concerning part.",
      "The ninth organisation becomes the first to publish its own succession. Historians will call it brave. Director Varn writes, in the same one-word style as before, a single word: 'Consequences.'",
    ],
    choices: [],
  },
  {
    id: "ST-09",
    chapter: 4,
    title: "Ending: The Silence Answers",
    setup: "Contact.",
    body: [
      "You answer with the truth. The source responds after exactly eleven minutes with a map: nine nodes, eight dark, one lit. The lit node is the archive. The other eight are labelled with identifiers, and one of them is not redacted.",
      "The signal ends. The Silence at the Void Frontier is measured, for the first time, as slightly less silent - a change so small the instrument logs it as a fault. You decide, alone, whether to report the fault. The archive records that you decide.",
    ],
    choices: [],
  },
];

export function getChapter(id: string): StoryChapter | undefined {
  return storyChapters.find((chapter) => chapter.id === id);
}
