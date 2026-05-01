import Joi from 'joi';
import { Team } from '@blipp/db';

export interface TeamDto {
    name: string;
    teamName: string;
    team: Team
}

export const renterGetByIdSchema = Joi.object({
    id: Joi.string().required(),
});
