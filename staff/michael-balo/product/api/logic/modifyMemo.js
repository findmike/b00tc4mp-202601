import { User, Memo } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError } from '../errors.js'

export const modifyMemo = function (userId, memoId, subject, body) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')
    if (memoId.trim() === '') throw new ValidationError('memoId is empty')
    if (subject.trim() === '') throw new ValidationError('subject is empty')
    if (body.trim() === '') throw new ValidationError('body is empty')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return Memo.findOne({ _id: memoId, user: userId })
                .catch(error => { throw new DatabaseError('Error finding memo', { cause: error }) })
                .then(memo => {
                    if (!memo) throw new NotFoundError('memo not found')

                    return Memo.findByIdAndUpdate(memoId, { subject: subject, body: body })
                        .catch(error => { throw new DatabaseError('Error updating memo', { cause: error }) })
                        .then(() => { })
                })
        })
}