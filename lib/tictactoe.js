// Powered by Mr Frank
class Tictactoe {
  constructor(arg = "x", arg2 = "o") {
    this.playerX = arg;
    this.playerO = arg2;
    this._currentTurn = false;
    this._x = 0;
    this._o = 0;
    this.turns = 0;
  }
  get board() {
    return this._x | this._o;
  }
  get currentTurn() {
    if (this._currentTurn) {
      return this.playerO;
    } else {
      return this.playerX;
    }
  }
  get winner() {
    const items = [448, 56, 7, 292, 146, 73, 273, 84];
    for (const value of items) {
      if ((this._x & value) === value) {
        return this.playerX;
      }
    }
    for (const value of items) {
      if ((this._o & value) === value) {
        return this.playerO;
      }
    }
    return null;
  }
  turn(arg, arg2) {
    if (this.winner || arg2 < 0 || arg2 > 8) {
      return -1;
    }
    if ((this._x | this._o) & (1 << arg2)) {
      return 0;
    }
    const value = 1 << arg2;
    if (this._currentTurn) {
      this._o |= value;
    } else {
      this._x |= value;
    }
    this._currentTurn = !this._currentTurn;
    this.turns++;
    return 1;
  }
  render() {
    return [...Array(9)].map((item, item2) => {
      const value = 1 << item2;
      if (this._x & value) {
        return "X";
      } else if (this._o & value) {
        return "O";
      } else {
        return item2 + 1;
      }
    });
  }
}
module.exports = Tictactoe;
