import { DateTime } from "luxon";

export default date => DateTime.fromISO(date, { zone: "utc" }).toFormat("d MMMM yyyy");
