import { isTaggedError } from "better-result";

// 関数が戻り値で返すエラーだけを取り出した型
export type ErrorOf<TFn extends (...args: never[]) => Promise<unknown>> = Extract<
  Awaited<ReturnType<TFn>>,
  Error
>;

// repo/ の関数が値として返すエラーを、TanStack Queryが要求するthrowベースの契約に変換する
export const throwIfError = <TResult>(result: TResult): Exclude<TResult, Error> => {
  if (isTaggedError(result)) {
    throw result;
  }
  return result as Exclude<TResult, Error>;
};
