

// ============================================
// FILE 4: app/player/playlists/create/page.tsx - Enhanced Playlist Creation
// ============================================
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Layout,
  Card,
  Form,
  Input,
  Button,
  Switch,
  Space,
  Divider,
  Typography,
  List,
  Avatar,
  Tag,
  Empty,
  Spin,
  message,
  Modal,
  Radio,
  AutoComplete
} from 'antd';
import {
  ArrowLeftOutlined,
  SaveOutlined,
  SearchOutlined,
  PlusOutlined,
  DeleteOutlined,
  SoundOutlined,
  GlobalOutlined,
  LockOutlined,
  PlayCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

interface Track {
  id: string;
  title: string;
  artist: string;
  artwork?: string;
  url: string;
  duration: number;
  source: string;
}

export default function CreatePlaylistPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [selectedTracks, setSelectedTracks] = useState<Track[]>([]);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [searchMethod, setSearchMethod] = useState<'name' | 'id'>('name');
  
  // Search by name
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [searching, setSearching] = useState(false);
  
  // Search by ID
  const [trackId, setTrackId] = useState('');
  const [loadingById, setLoadingById] = useState(false);

  // Browse all tracks
  const [allTracks, setAllTracks] = useState<Track[]>([]);
  const [loadingAllTracks, setLoadingAllTracks] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  // Load all available tracks for browsing
  const loadAllTracks = async () => {
    setLoadingAllTracks(true);
    try {
      // Fetch from multiple sources
      const [likedRes, uploadsRes, discoverRes] = await Promise.all([
        fetch('/api/liked'),
        fetch('/api/uploads'),
        fetch('/api/tracks') // Assuming you have an endpoint for all tracks
      ]);

      const tracks: Track[] = [];
      
      if (likedRes.ok) {
        const liked = await likedRes.json();
        tracks.push(...liked);
      }
      
      if (uploadsRes.ok) {
        const uploads = await uploadsRes.json();
        tracks.push(...uploads);
      }
      
      if (discoverRes.ok) {
        const discover = await discoverRes.json();
        tracks.push(...discover);
      }

      // Remove duplicates based on track ID
      const uniqueTracks = tracks.filter((track, index, self) =>
        index === self.findIndex(t => t.id === track.id)
      );

      setAllTracks(uniqueTracks);
    } catch (error) {
      console.error('Error loading tracks:', error);
      message.error('Failed to load tracks');
    } finally {
      setLoadingAllTracks(false);
    }
  };

  // Search tracks by name
  const handleSearchByName = async (query: string) => {
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      // Search in all available tracks
      const filtered = allTracks.filter(track =>
        track.title.toLowerCase().includes(query.toLowerCase()) ||
        track.artist.toLowerCase().includes(query.toLowerCase())
      );

      setSearchResults(filtered);
    } catch (error) {
      console.error('Search error:', error);
      message.error('Search failed');
    } finally {
      setSearching(false);
    }
  };

  // Load track by ID
  const handleLoadById = async () => {
    if (!trackId.trim()) {
      message.warning('Please enter a track ID');
      return;
    }

    setLoadingById(true);
    try {
      // Try to find in all tracks first
      const found = allTracks.find(t => t.id === trackId.trim());
      
      if (found) {
        addTrackToPlaylist(found);
        setTrackId('');
        message.success('Track added!');
      } else {
        // Try to fetch from API
        const res = await fetch(`/api/tracks/${trackId.trim()}`);
        if (res.ok) {
          const track = await res.json();
          addTrackToPlaylist(track);
          setTrackId('');
          message.success('Track added!');
        } else {
          message.error('Track not found');
        }
      }
    } catch (error) {
      console.error('Error loading track:', error);
      message.error('Failed to load track');
    } finally {
      setLoadingById(false);
    }
  };

  // Add track to playlist
  const addTrackToPlaylist = (track: Track) => {
    // Check if already added
    const exists = selectedTracks.some(t => t.id === track.id);
    if (exists) {
      message.info('Track already added to playlist');
      return;
    }

    setSelectedTracks([...selectedTracks, track]);
  };

  // Remove track from playlist
  const removeTrack = (trackId: string) => {
    setSelectedTracks(selectedTracks.filter(t => t.id !== trackId));
  };

  // Create playlist
  const handleCreatePlaylist = async (values: any) => {
    if (selectedTracks.length === 0) {
      message.warning('Please add at least one track to your playlist');
      return;
    }

    setLoading(true);
    try {
      // Create playlist
      const playlistRes = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          description: values.description || '',
          isPublic: values.isPublic || false
        })
      });

      if (!playlistRes.ok) {
        throw new Error('Failed to create playlist');
      }

      const playlist = await playlistRes.json();

      // Add tracks to playlist
      for (const track of selectedTracks) {
        await fetch(`/api/playlists/${playlist._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            track: {
              id: track.id,
              title: track.title,
              artist: track.artist,
              artwork: track.artwork || '',
              url: track.url,
              duration: track.duration || 0,
              source: track.source || 'unknown'
            },
            action: 'add'
          })
        });
      }

      message.success('Playlist created successfully!');
      router.push('/player/playlists');
    } catch (error) {
      console.error('Error creating playlist:', error);
      message.error('Failed to create playlist');
    } finally {
      setLoading(false);
    }
  };

  // Format duration
  const formatDuration = (seconds: number) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => router.push('/player/playlists')}
            style={{ marginBottom: '16px' }}
          >
            Back to Playlists
          </Button>
          <Title level={2}>Create New Playlist</Title>
          <Paragraph type="secondary">
            Give your playlist a name, add tracks, and start organizing your music collection.
          </Paragraph>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Left Column - Playlist Details */}
          <Card title="Playlist Details">
            <Form
              form={form}
              layout="vertical"
              onFinish={handleCreatePlaylist}
            >
              <Form.Item
                name="name"
                label="Playlist Name"
                rules={[{ required: true, message: 'Please enter a playlist name' }]}
              >
                <Input
                  placeholder="My Awesome Playlist"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="description"
                label="Description (Optional)"
              >
                <TextArea
                  placeholder="Describe your playlist..."
                  rows={4}
                  maxLength={200}
                  showCount
                />
              </Form.Item>

              <Form.Item
                name="isPublic"
                label="Visibility"
                valuePropName="checked"
              >
                <Switch
                  checkedChildren={<><GlobalOutlined /> Public</>}
                  unCheckedChildren={<><LockOutlined /> Private</>}
                />
              </Form.Item>

              <Divider />

              <Space direction="vertical" style={{ width: '100%' }}>
                <Text strong>Tracks in Playlist: {selectedTracks.length}</Text>
                
                <Button
                  type="dashed"
                  block
                  icon={<PlusOutlined />}
                  onClick={() => {
                    loadAllTracks();
                    setSearchModalVisible(true);
                  }}
                >
                  Add Tracks
                </Button>

                <Button
                  type="primary"
                  block
                  icon={<SaveOutlined />}
                  htmlType="submit"
                  loading={loading}
                  disabled={selectedTracks.length === 0}
                  size="large"
                >
                  Create Playlist
                </Button>
              </Space>
            </Form>
          </Card>

          {/* Right Column - Track List */}
          <Card title={`Selected Tracks (${selectedTracks.length})`}>
            {selectedTracks.length === 0 ? (
              <Empty
                description="No tracks added yet"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => {
                    loadAllTracks();
                    setSearchModalVisible(true);
                  }}
                >
                  Add Tracks
                </Button>
              </Empty>
            ) : (
              <List
                dataSource={selectedTracks}
                renderItem={(track, index) => (
                  <List.Item
                    actions={[
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => removeTrack(track.id)}
                      />
                    ]}
                  >
                    <List.Item.Meta
                      avatar={
                        <div style={{ position: 'relative' }}>
                          {track.artwork ? (
                            <Avatar src={track.artwork} shape="square" size={48} />
                          ) : (
                            <Avatar icon={<SoundOutlined />} shape="square" size={48} />
                          )}
                          <div style={{
                            position: 'absolute',
                            top: '-8px',
                            left: '-8px',
                            background: '#1890ff',
                            color: '#fff',
                            borderRadius: '50%',
                            width: '20px',
                            height: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            fontWeight: 'bold'
                          }}>
                            {index + 1}
                          </div>
                        </div>
                      }
                      title={track.title}
                      description={
                        <Space size="small">
                          <Text type="secondary">{track.artist}</Text>
                          {track.duration > 0 && (
                            <Tag>{formatDuration(track.duration)}</Tag>
                          )}
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </div>
      </div>

      {/* Add Tracks Modal */}
      <Modal
        title="Add Tracks to Playlist"
        open={searchModalVisible}
        onCancel={() => {
          setSearchModalVisible(false);
          setSearchQuery('');
          setSearchResults([]);
          setTrackId('');
        }}
        footer={null}
        width={800}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {/* Search Method Selector */}
          <Radio.Group
            value={searchMethod}
            onChange={(e) => setSearchMethod(e.target.value)}
            buttonStyle="solid"
          >
            <Radio.Button value="name">
              <SearchOutlined /> Search by Name
            </Radio.Button>
            <Radio.Button value="id">
              <SoundOutlined /> Add by Track ID
            </Radio.Button>
          </Radio.Group>

          {/* Search by Name */}
          {searchMethod === 'name' && (
            <>
              <Input.Search
                placeholder="Search for tracks by name or artist..."
                size="large"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  handleSearchByName(e.target.value);
                }}
                loading={searching}
                prefix={<SearchOutlined />}
              />

              {searchQuery.length > 0 ? (
                searching ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Spin />
                  </div>
                ) : searchResults.length > 0 ? (
                  <List
                    dataSource={searchResults}
                    style={{ maxHeight: '400px', overflow: 'auto' }}
                    renderItem={(track) => {
                      const isAdded = selectedTracks.some(t => t.id === track.id);
                      return (
                        <List.Item
                          actions={[
                            <Button
                              type={isAdded ? 'default' : 'primary'}
                              icon={isAdded ? <DeleteOutlined /> : <PlusOutlined />}
                              onClick={() => {
                                if (isAdded) {
                                  removeTrack(track.id);
                                } else {
                                  addTrackToPlaylist(track);
                                }
                              }}
                            >
                              {isAdded ? 'Remove' : 'Add'}
                            </Button>
                          ]}
                        >
                          <List.Item.Meta
                            avatar={
                              track.artwork ? (
                                <Avatar src={track.artwork} shape="square" size={48} />
                              ) : (
                                <Avatar icon={<SoundOutlined />} shape="square" size={48} />
                              )
                            }
                            title={track.title}
                            description={
                              <Space>
                                <Text type="secondary">{track.artist}</Text>
                                {track.duration > 0 && (
                                  <Tag>{formatDuration(track.duration)}</Tag>
                                )}
                                <Tag color="blue">{track.source}</Tag>
                              </Space>
                            }
                          />
                        </List.Item>
                      );
                    }}
                  />
                ) : (
                  <Empty description="No tracks found" />
                )
              ) : (
                loadingAllTracks ? (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Spin />
                    <p style={{ marginTop: '16px' }}>Loading tracks...</p>
                  </div>
                ) : (
                  <div>
                    <Text type="secondary">Browse all tracks:</Text>
                    <List
                      dataSource={allTracks.slice(0, 20)}
                      style={{ maxHeight: '400px', overflow: 'auto', marginTop: '16px' }}
                      renderItem={(track) => {
                        const isAdded = selectedTracks.some(t => t.id === track.id);
                        return (
                          <List.Item
                            actions={[
                              <Button
                                type={isAdded ? 'default' : 'primary'}
                                icon={isAdded ? <DeleteOutlined /> : <PlusOutlined />}
                                onClick={() => {
                                  if (isAdded) {
                                    removeTrack(track.id);
                                  } else {
                                    addTrackToPlaylist(track);
                                  }
                                }}
                              >
                                {isAdded ? 'Remove' : 'Add'}
                              </Button>
                            ]}
                          >
                            <List.Item.Meta
                              avatar={
                                track.artwork ? (
                                  <Avatar src={track.artwork} shape="square" size={48} />
                                ) : (
                                  <Avatar icon={<SoundOutlined />} shape="square" size={48} />
                                )
                              }
                              title={track.title}
                              description={
                                <Space>
                                  <Text type="secondary">{track.artist}</Text>
                                  {track.duration > 0 && (
                                    <Tag>{formatDuration(track.duration)}</Tag>
                                  )}
                                </Space>
                              }
                            />
                          </List.Item>
                        );
                      }}
                    />
                  </div>
                )
              )}
            </>
          )}

          {/* Add by Track ID */}
          {searchMethod === 'id' && (
            <>
              <Space.Compact style={{ width: '100%' }}>
                <Input
                  placeholder="Enter track ID (e.g., 1234567890)"
                  size="large"
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  onPressEnter={handleLoadById}
                />
                <Button
                  type="primary"
                  size="large"
                  icon={<PlusOutlined />}
                  loading={loadingById}
                  onClick={handleLoadById}
                >
                  Add
                </Button>
              </Space.Compact>
              
              <div style={{
                background: '#e6f7ff',
                border: '1px solid #91d5ff',
                borderRadius: '8px',
                padding: '12px'
              }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  💡 <strong>Tip:</strong> You can find track IDs in the track details or share links.
                </Text>
              </div>
            </>
          )}
        </Space>
      </Modal>
    </Layout>
  );
}