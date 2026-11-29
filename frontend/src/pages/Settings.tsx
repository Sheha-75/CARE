import { useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import {
  Box, Button, Card, CardContent, Chip, Divider, Stack,
  TextField, Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { motion } from 'framer-motion';
import PersonIcon from '@mui/icons-material/Person';
import PaletteIcon from '@mui/icons-material/Palette';
import LockIcon from '@mui/icons-material/Lock';
import DarkIcon from '@mui/icons-material/Brightness4';
import LightIcon from '@mui/icons-material/Brightness7';
import ShieldIcon from '@mui/icons-material/Security';
import { api, errMsg } from '../api';
import { useAuth } from '../auth';
import { useThemeMode, MONO } from '../theme';
import { useToast } from '../toast';

export default function Settings() {
  const { user } = useAuth();
  const { mode, toggle } = useThemeMode();
  const isDark = mode === 'dark';
  const toast = useToast();

  const [cur, setCur] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');

  let expires = '-';
  try {
    expires = new Date(
      jwtDecode<{ exp: number }>(sessionStorage.getItem('care_token') ?? '').exp * 1000
    ).toLocaleString();
  } catch { /* none */ }

  const mismatch = pw2.length > 0 && pw !== pw2;

  const change = async () => {
    try {
      await api.post('/api/auth/change-password', { currentPassword: cur, newPassword: pw });
      toast('Password changed successfully');
      setCur(''); setPw(''); setPw2('');
    } catch (e: unknown) {
      const err = e as { response?: { data?: { fieldErrors?: { newPassword?: string }; message?: string } }; message?: string };
      toast(err?.response?.data?.fieldErrors?.newPassword ?? err?.response?.data?.message ?? errMsg(e), 'error');
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1 } }),
  };

  return (
    <Box sx={{ display: 'grid', gap: 3, maxWidth: 680 }}>
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <Typography variant="h5" fontWeight={800}>Settings</Typography>
        <Typography variant="body2" color="text.secondary">Profile, display mode, and credentials</Typography>
      </motion.div>

      {/* Account */}
      <motion.div custom={0} initial="hidden" animate="visible" variants={cardVariants}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <PersonIcon sx={{ color: isDark ? '#ffffff' : '#09090b', fontSize: 20 }} />
              <Typography fontWeight={700}>Account Profile</Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Box
                sx={{
                  width: 52, height: 52, borderRadius: '50%',
                  backgroundColor: isDark ? MONO.white : MONO.black,
                  color: isDark ? MONO.black : MONO.white,
                  display: 'grid', placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Typography fontWeight={800} sx={{ fontSize: 22 }}>
                  {user?.username?.[0]?.toUpperCase()}
                </Typography>
              </Box>
              <Box>
                <Typography fontWeight={700}>{user?.username}</Typography>
                <Chip size="small" label={user?.role} variant="outlined" sx={{ mt: 0.5 }} />
              </Box>
            </Box>

            <Divider sx={{ my: 1.5 }} />
            <Typography variant="body2" color="text.secondary">
              Session token expires: <b>{expires}</b>
            </Typography>
          </CardContent>
        </Card>
      </motion.div>

      {/* Appearance */}
      <motion.div custom={1} initial="hidden" animate="visible" variants={cardVariants}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <PaletteIcon sx={{ color: isDark ? '#ffffff' : '#09090b', fontSize: 20 }} />
              <Typography fontWeight={700}>Display Mode</Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography fontWeight={600} variant="body2">Color Theme</Typography>
                <Typography variant="caption" color="text.secondary">
                  Minimalist Monochrome ({mode === 'dark' ? 'Obsidian Carbon' : 'Clean White'})
                </Typography>
              </Box>
              <Button
                variant="outlined"
                size="small"
                startIcon={mode === 'dark' ? <LightIcon /> : <DarkIcon />}
                onClick={toggle}
                sx={{ minWidth: 160 }}
              >
                Switch to {mode === 'dark' ? 'Light' : 'Dark'} mode
              </Button>
            </Box>
          </CardContent>
        </Card>
      </motion.div>

      {/* Change password */}
      <motion.div custom={2} initial="hidden" animate="visible" variants={cardVariants}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <LockIcon sx={{ color: isDark ? '#ffffff' : '#09090b', fontSize: 20 }} />
              <Typography fontWeight={700}>Security &amp; Password</Typography>
            </Box>
            <Stack spacing={2}>
              <TextField
                label="Current password" type="password" value={cur}
                onChange={(e) => setCur(e.target.value)} autoComplete="current-password"
              />
              <TextField
                label="New password (10+ characters)" type="password" value={pw}
                onChange={(e) => setPw(e.target.value)} autoComplete="new-password"
              />
              <TextField
                label="Repeat new password" type="password" value={pw2}
                onChange={(e) => setPw2(e.target.value)}
                error={mismatch}
                helperText={mismatch ? 'Passwords do not match' : ''}
                autoComplete="new-password"
              />
              <Button
                variant="contained"
                onClick={change}
                disabled={!cur || pw.length < 10 || pw !== pw2}
                startIcon={<ShieldIcon />}
              >
                Update credentials
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </motion.div>
    </Box>
  );
}
