import { Request, Response, NextFunction } from "express";
import { AnyZodObject } from "zod";

interface ValidationTargets {
  body?: AnyZodObject;
  query?: AnyZodObject;
  params?: AnyZodObject;
}

/**
 * Validates and REPLACES req.body/query/params with the parsed (and typed)
 * result, so controllers always work with clean data. Throws ZodError on
 * failure, which error.middleware.ts turns into a 400 VALIDATION_ERROR.
 */
export function validate(schemas: ValidationTargets) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as typeof req.query;
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as typeof req.params;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}
