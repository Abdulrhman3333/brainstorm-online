export type Topic = {
  id: string;
  title: string;
  position: number;
  createdBy: string;
  createdAt: number;
  ideasCount: number;
};

export type Idea = {
  id: string;
  topicId: string;
  title: string;
  description: string;
  createdBy: string;
  authorName: string;
  createdAt: number;
  updatedAt: number;
  likes: number;
  dislikes: number;
  commentsCount: number;
  myVote: number;
};

export type Comment = {
  id: string;
  ideaId: string;
  body: string;
  createdBy: string;
  authorName: string;
  createdAt: number;
  updatedAt: number;
  likes: number;
  dislikes: number;
  myVote: number;
};

export type Snapshot = {
  v: number;
  session: { code: string; title: string };
  topics: Topic[];
  ideas: Idea[];
  comments: Comment[];
};

export type VoteValue = 1 | -1 | 0;

export type IdeaSort = "top" | "new";
