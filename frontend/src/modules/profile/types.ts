export type Profile = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type Result<T> = {ok: true; value: T} | {ok: false; error: string};
