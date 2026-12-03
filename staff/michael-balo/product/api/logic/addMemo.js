import { User, Memo } from '../data/index.js'
import { ValidationError, DatabaseError, NotFoundError } from '../errors.js'

export const addMemo = function (userId, subject, body) {
    if (userId.trim() === '') throw new ValidationError('userId is empty')
    if (subject.trim() === '') throw new ValidationError('subject is empty')
    if (body.trim() === '') throw new ValidationError('body is empty')

    return User.findById(userId)
        .catch(error => { throw new DatabaseError('Error finding user by ID', { cause: error }) })
        .then(user => {
            if (!user) throw new NotFoundError('user not found')

            return Memo.create({
                user: userId,
                subject: subject,
                body: body
            })
                .catch(error => { throw new DatabaseError('Error creating memo', { cause: error }) })
                .then(() => { })
        })
}