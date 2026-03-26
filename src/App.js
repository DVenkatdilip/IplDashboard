import {Component} from 'react'
import {BrowserRouter, Switch, Route, Link} from 'react-router-dom'

const teamsApiUrl = 'https://apis.ccbp.in/ipl'
const teamMatchesApiUrl = id => `https://apis.ccbp.in/ipl/${id}`

/* ---------- HOME ---------- */

class Home extends Component {
  state = {
    teamsList: [],
    isLoading: true,
  }

  componentDidMount() {
    this.getTeams()
  }

  async getTeams() {
    const response = await fetch(teamsApiUrl)
    const data = await response.json()

    const formattedData = data.teams.map(team => ({
      id: team.id,
      name: team.name,
      imageUrl: team.team_image_url,
    }))

    this.setState({
      teamsList: formattedData,
      isLoading: false,
    })
  }

  renderLoader() {
    return <div data-testid='loader'>Loading...</div>
  }

  renderTeams() {
    const {teamsList} = this.state

    return (
      <ul>
        {teamsList.map(team => (
          <Link key={team.id} to={`/team-matches/${team.id}`}>
            <li>
              <img src={team.imageUrl} alt={team.name} />
              <p>{team.name}</p>
            </li>
          </Link>
        ))}
      </ul>
    )
  }

  render() {
    const {isLoading} = this.state

    return (
      <div>
        <h1>IPL Dashboard</h1>

        <img
          src='https://assets.ccbp.in/frontend/react-js/ipl-logo-img.png'
          alt='ipl logo'
        />

        {isLoading ? this.renderLoader() : this.renderTeams()}
      </div>
    )
  }
}

/* ---------- TEAM MATCHES ---------- */

class TeamMatches extends Component {
  state = {
    bannerUrl: '',
    latestMatch: {},
    recentMatches: [],
    isLoading: true,
  }

  componentDidMount() {
    this.getMatches()
  }

  async getMatches() {
    const {match} = this.props
    const {id} = match.params

    const response = await fetch(teamMatchesApiUrl(id))
    const data = await response.json()

    const latest = {
      umpires: data.latest_match_details.umpires,
      competingTeam: data.latest_match_details.competing_team,
      competingLogo: data.latest_match_details.competing_team_logo,
      date: data.latest_match_details.date,
      venue: data.latest_match_details.venue,
      result: data.latest_match_details.result,
      firstInnings: data.latest_match_details.first_innings,
      secondInnings: data.latest_match_details.second_innings,
      manOfMatch: data.latest_match_details.man_of_the_match,
    }

    const recent = data.recent_matches.map(matchItem => ({
      id: matchItem.id,
      competingTeam: matchItem.competing_team,
      competingLogo: matchItem.competing_team_logo,
      result: matchItem.result,
      status: matchItem.match_status,
    }))

    this.setState({
      bannerUrl: data.team_banner_url,
      latestMatch: latest,
      recentMatches: recent,
      isLoading: false,
    })
  }

  renderLoader() {
    return <div data-testid='loader'>Loading...</div>
  }

  renderRecentMatches() {
    const {recentMatches} = this.state

    return (
      <ul>
        {recentMatches.map(match => (
          <li key={match.id}>
            <img
              src={match.competingLogo}
              alt={`competing team ${match.competingTeam}`}
            />
            <p>{match.competingTeam}</p>
            <p>{match.result}</p>
            <p>{match.status}</p>
          </li>
        ))}
      </ul>
    )
  }

  render() {
    const {bannerUrl, latestMatch, isLoading} = this.state

    return (
      <div>
        {isLoading ? (
          this.renderLoader()
        ) : (
          <>
            <img src={bannerUrl} alt='team banner' />

            <div>
              <p>{latestMatch.competingTeam}</p>
              <p>{latestMatch.date}</p>
              <p>{latestMatch.venue}</p>
              <p>{latestMatch.result}</p>

              <img
                src={latestMatch.competingLogo}
                alt={`latest match ${latestMatch.competingTeam}`}
              />

              <p>{latestMatch.firstInnings}</p>
              <p>{latestMatch.secondInnings}</p>
              <p>{latestMatch.manOfMatch}</p>
              <p>{latestMatch.umpires}</p>
            </div>

            {this.renderRecentMatches()}
          </>
        )}
      </div>
    )
  }
}

/* ---------- NOT FOUND ---------- */

const NotFound = () => <h1>Page Not Found</h1>

/* ---------- ROUTER ---------- */

const App = () => (
  <BrowserRouter>
    <Switch>
      <Route exact path='/' component={Home} />
      <Route exact path='/team-matches/:id' component={TeamMatches} />
      <Route component={NotFound} />
    </Switch>
  </BrowserRouter>
)

export default App
