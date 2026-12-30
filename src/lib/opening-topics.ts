import { CEFR_LEVELS, type CefrLevel } from "@/lib/cefr";

// The topics the AI opens a conversation about, decided by Jarón on 29-12-2026. The list
// is his, word for word. Two groups: everyone, and topics from B1 up, which ask for an
// opinion, looking back, a story in the past tense or "what would you do if". Every
// conversation picks again, with no memory of earlier picks, so a topic can come back (a
// memory can come later). The server picks, so the client and the request contract don't
// change.

type OpeningTopic = {
  text: string;
  /** The lowest level the topic is picked for. */
  minimumLevel: CefrLevel;
};

const OPENING_TOPICS: readonly OpeningTopic[] = [
  // Food
  {
    text: "A dish someone in your family always used to make",
    minimumLevel: "A1",
  },
  { text: "Cooking something for the first time", minimumLevel: "A1" },
  { text: "The best meal you had while travelling", minimumLevel: "A1" },
  {
    text: "Markets, bakeries and where you like to buy food",
    minimumLevel: "A1",
  },

  // Travel and places
  { text: "A place you would love to visit, and why", minimumLevel: "A1" },
  { text: "A trip that didn't go as planned", minimumLevel: "B1" },
  { text: "The town or neighbourhood where you grew up", minimumLevel: "A1" },
  {
    text: "Holidays: being active or doing nothing at all",
    minimumLevel: "A1",
  },

  // Hobbies and learning
  { text: "A hobby you picked up recently", minimumLevel: "A1" },
  {
    text: "Something you would like to learn but haven't started yet",
    minimumLevel: "A1",
  },
  {
    text: "Learning a language: what works for you and what doesn't",
    minimumLevel: "B1",
  },
  {
    text: "Music that takes you back to a certain time in your life",
    minimumLevel: "B1",
  },

  // Books, films and listening
  { text: "A book or series you recommended to someone", minimumLevel: "A1" },
  { text: "A film you have watched more than once", minimumLevel: "A1" },
  { text: "Podcasts or radio programmes you enjoy", minimumLevel: "A1" },

  // Daily life and work
  { text: "What a good day at work looks like", minimumLevel: "A1" },
  {
    text: "Your first job, or a job you had when you were young",
    minimumLevel: "A1",
  },
  { text: "Morning person or evening person", minimumLevel: "A1" },
  {
    text: "A small daily habit you wouldn't want to give up",
    minimumLevel: "A1",
  },

  // Outdoors and seasons
  { text: "Your favourite season and what you do in it", minimumLevel: "A1" },
  { text: "Walking, cycling or spending time outside", minimumLevel: "A1" },
  { text: "Animals and pets", minimumLevel: "A1" },

  // People and traditions
  { text: "A friend you have known for a long time", minimumLevel: "A1" },
  { text: "How you like to celebrate your birthday", minimumLevel: "A1" },
  {
    text: "A local tradition or celebration where you live",
    minimumLevel: "A1",
  },

  // Home
  { text: "What makes a place feel like home", minimumLevel: "B1" },
  { text: "Moving house", minimumLevel: "A1" },

  // Reflection
  {
    text: "Something that has changed in your life in the last few years",
    minimumLevel: "B1",
  },
  { text: "A small thing that made you happy recently", minimumLevel: "A1" },
  { text: "Something you changed your mind about", minimumLevel: "B1" },

  // Sport
  { text: "A sport you played as a child, or still play", minimumLevel: "A1" },
  {
    text: "Watching sport: in the stadium, on TV, or not at all",
    minimumLevel: "A1",
  },
  { text: "A big sporting event you remember", minimumLevel: "A1" },
  { text: "Keeping fit: what works for you", minimumLevel: "A1" },

  // Relationships
  { text: "How you met one of the people closest to you", minimumLevel: "B1" },
  {
    text: "Growing up with brothers, sisters or cousins around",
    minimumLevel: "A1",
  },
  {
    text: "Neighbours: knowing them well or barely at all",
    minimumLevel: "A1",
  },
  {
    text: "How dating and relationships have changed since your parents' generation",
    minimumLevel: "B1",
  },

  // Politics
  {
    text: "Something people in your country often disagree about",
    minimumLevel: "B1",
  },
  { text: "Whether you follow politics, and how", minimumLevel: "B1" },
  {
    text: "What you would change if you ran your country for a day",
    minimumLevel: "B1",
  },
  { text: "What elections are like where you live", minimumLevel: "B1" },

  // Religion
  {
    text: "Religious holidays, and how you celebrate them or not",
    minimumLevel: "A1",
  },
  {
    text: "The role religion played when you were growing up",
    minimumLevel: "B1",
  },
  {
    text: "What gives you a sense of meaning, religious or not",
    minimumLevel: "B1",
  },
  {
    text: "A beautiful religious building you have visited",
    minimumLevel: "A1",
  },
];

/**
 * A random topic whose minimum level is not above `level`, in the order of
 * `CEFR_LEVELS`: A1 and A2 pick from the topics for everyone, B1 and up from all of them.
 */
export function pickOpeningTopic(level: CefrLevel): string {
  const levelIndex = CEFR_LEVELS.indexOf(level);
  const topicsForLevel = OPENING_TOPICS.filter(
    (topic) => CEFR_LEVELS.indexOf(topic.minimumLevel) <= levelIndex,
  );

  return topicsForLevel[Math.floor(Math.random() * topicsForLevel.length)].text;
}
