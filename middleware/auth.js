const ensureAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  req.flash('error_msg', 'Veuillez vous connecter pour accéder à cette page');
  res.redirect('/auth/login');
};

const ensureRole = (...roles) => {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      req.flash('error_msg', 'Accès refusé');
      return res.redirect('/auth/login');
    }
    if (roles.includes(req.session.user.role)) {
      return next();
    }
    req.flash('error_msg', 'Vous n\'avez pas les droits pour accéder à cette page');
    return res.redirect('/');
  };
};

module.exports = { ensureAuthenticated, ensureRole };
