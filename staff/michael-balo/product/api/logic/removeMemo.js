import { User, Memo } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError } from '../errors.js'

export const removeMemo = function (userId, memoId) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')
    if (memoId.trim() === '') throw new ValidationError('memoId is empty')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return Memo.findOne({ _id: memoId, user: userId })
                .catch(error => { throw new DatabaseError('Error finding memo', { cause: error }) })
                .then(memo => {
                    if (!memo) throw new NotFoundError('memo not found')

                    return Memo.findByIdAndDelete(memoId)
                        .catch(error => { throw new DatabaseError('Error deleting memo', { cause: error }) })
                        .then(() => { })
                })
        })
}