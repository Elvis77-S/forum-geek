export function computePollResults(poll, uid) {
  const votes = poll?.votes || {}
  const options = poll?.options || []
  const totalVotes = Object.keys(votes).length

  const perOption = options.map((text, index) => {
    const count = Object.values(votes).filter((v) => v === index).length
    return {
      index,
      text,
      count,
      percent: totalVotes === 0 ? 0 : Math.round((count / totalVotes) * 100),
    }
  })

  return {
    totalVotes,
    perOption,
    myVote: uid in votes ? votes[uid] : null,
  }
}
