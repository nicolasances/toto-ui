/**
 * Base class of every error raised when the token files break a rule. The message always names the offending token.
 */
export class TokenError extends Error {

    constructor(message: string) {
        super(message)
        this.name = new.target.name
    }
}

/** A token has no $type, or has a malformed $value. */
export class MalformedTokenError extends TokenError { }

/** A token declares a $type that is not supported. */
export class UnknownTypeError extends TokenError { }

/** A reference points to a token that does not exist. */
export class BrokenReferenceError extends TokenError { }

/** A chain of references leads back to itself. */
export class CircularReferenceError extends TokenError { }

/** A whole-value reference points to a token of a different type. */
export class TypeMismatchError extends TokenError { }

/** A semantic token holds a raw value instead of a single reference. */
export class RawValueInSemanticError extends TokenError { }

/** The same token name is defined twice. */
export class DuplicateTokenError extends TokenError { }

/** A token that the build depends on is missing. */
export class MissingRequiredTokenError extends TokenError { }
