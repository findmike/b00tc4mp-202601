import { User, Memo } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError } from '../errors.js'

export const getMemos = function (userId) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return Memo.find({ user: userId })
                .catch(error => { throw new DatabaseError('Error finding memos', { cause: error }) })
                .then(memos => memos)
        })
}