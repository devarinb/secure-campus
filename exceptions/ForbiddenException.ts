import Exception from './Exception'

export default class ForbiddenException extends Exception {
	constructor(message: string, status: number = 403) {
		super(message, status)
	}
}
