import { DomainError } from '../../common/errors/domain-error';

export const UPC_ALREADY_EXISTS_MESSAGE = 'El código UPC ya existe';

export class UpcAlreadyExistsError extends DomainError {
  constructor() {
    super(UPC_ALREADY_EXISTS_MESSAGE);
  }
}
