import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Fade,
  Typography,
} from '@material-ui/core';
import React, { useContext } from 'react';
import { setOrderType } from '../actions';
import Logo from '../components/Logo';
import { Store } from '../Store';
import { useStyles } from '../styles';
import clsx from 'clsx'; // <- Tambahkan ini

export default function ChooseScreen(props) {
  const styles = useStyles();
  const { dispatch } = useContext(Store);

  const chooseHandler = (orderType) => {
    setOrderType(dispatch, orderType);
    props.history.push('/order');
  };

  return (
    <Fade in={true}>
      <Box className={clsx(styles.root, styles.choose)}>
        <Box className={clsx(styles.main, styles.center)}>
          <Logo large />
          <Typography
            variant="h3"
            component="h3"
            className={styles.center}
            gutterBottom
          >
            How would you like to enjoy your coffee today?
          </Typography>
          <Box className={styles.cards}>
            <Card className={clsx(styles.card, styles.space)}>
              <CardActionArea onClick={() => chooseHandler('Enjoy here')}>
                <CardMedia
                  component="img"
                  alt="Enjoy here"
                  image="/images/eatin.png"
                  className={styles.media}
                />
                <CardContent>
                  <Typography
                    gutterBottom
                    variant="h4"
                    color="textPrimary"
                    component="p"
                  >
                    Enjoy Here
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
            <Card className={clsx(styles.card, styles.space)}>
              <CardActionArea onClick={() => chooseHandler('Grab & Go')}>
                <CardMedia
                  component="img"
                  alt="Grab & Go"
                  image="/images/takeout.png"
                  className={styles.media}
                />
                <CardContent>
                  <Typography
                    gutterBottom
                    variant="h4"
                    color="textPrimary"
                    component="p"
                  >
                    Grab & Go
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Box>
        </Box>
      </Box>
    </Fade>
  );
}
