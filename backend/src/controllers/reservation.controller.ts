import { Request, Response, NextFunction } from "express";
import * as reservationService from "../services/reservation.service";
import { sendSuccess, sendSuccessPaginated } from "../utils/response";

export async function createReservationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const reservation = await reservationService.createReservation(req.body);
    sendSuccess(res, reservation, 201);
  } catch (err) {
    next(err);
  }
}

export async function listReservationsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { data, pagination } = await reservationService.listReservations(
      // validated by listReservationsQuerySchema in the route
      req.query as unknown as Parameters<typeof reservationService.listReservations>[0]
    );
    sendSuccessPaginated(res, data, pagination);
  } catch (err) {
    next(err);
  }
}

export async function updateReservationStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const reservation = await reservationService.updateReservationStatus(
      req.params.id,
      req.body.status
    );
    sendSuccess(res, reservation);
  } catch (err) {
    next(err);
  }
}

export async function deleteReservationHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await reservationService.deleteReservation(req.params.id);
    sendSuccess(res, { id: req.params.id });
  } catch (err) {
    next(err);
  }
}
