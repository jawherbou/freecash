export type Success<T> = { ok: true; value: T };
export type Failure = { ok: false; error: string };
export type Result<T> = Success<T> | Failure;

export function success<T>(value: T): Success<T> {
  return { ok: true, value };
}

export function failure(error: string): Failure {
  return { ok: false, error };
}

export function isSuccess<T>(result: Result<T>): result is Success<T> {
  return result.ok === true;
}

export function isFailure<T>(result: Result<T>): result is Failure {
  return result.ok === false;
}
