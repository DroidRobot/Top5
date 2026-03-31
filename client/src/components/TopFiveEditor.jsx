import { useState, useEffect } from 'react'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Plus, Trash2, Image, X, Save, Eye, EyeOff, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'

function SortableArtist({ artist, index, onUpdate, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: artist.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0,
    opacity: isDragging ? 0.8 : 1,
  }

  const rankColors = [
    'from-yellow-400 to-yellow-600',
    'from-gray-300 to-gray-500',
    'from-amber-600 to-amber-800',
    'from-primary-400 to-primary-600',
    'from-purple-400 to-purple-600',
  ]

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border-2 ${
        isDragging ? 'border-primary-500 shadow-lg' : 'border-gray-200 dark:border-gray-700'
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        className="touch-none p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-5 h-5" />
      </button>

      <div
        className={`w-8 h-8 rounded-full bg-gradient-to-br ${rankColors[index]} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}
      >
        {index + 1}
      </div>

      <div className="flex-1 space-y-2">
        <input
          type="text"
          value={artist.name}
          onChange={(e) => onUpdate(artist.id, 'name', e.target.value)}
          placeholder="Artist name"
          className="input py-1.5 text-sm"
        />
        <div className="flex gap-2">
          <input
            type="url"
            value={artist.imageUrl || ''}
            onChange={(e) => onUpdate(artist.id, 'imageUrl', e.target.value)}
            placeholder="Image URL (optional)"
            className="input py-1.5 text-xs flex-1"
          />
          <input
            type="text"
            value={artist.note || ''}
            onChange={(e) => onUpdate(artist.id, 'note', e.target.value)}
            placeholder="Note (optional)"
            className="input py-1.5 text-xs flex-1"
          />
        </div>
      </div>

      {artist.imageUrl && (
        <img
          src={artist.imageUrl}
          alt={artist.name}
          className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
          onError={(e) => e.target.style.display = 'none'}
        />
      )}

      <button
        onClick={() => onDelete(artist.id)}
        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  )
}

export default function TopFiveEditor({ initialData, onSave }) {
  const [artists, setArtists] = useState([])
  const [visibility, setVisibility] = useState('public')
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    if (initialData) {
      setArtists(
        initialData.artists?.map((a, i) => ({
          ...a,
          id: a.id || `temp-${i}`,
        })) || []
      )
      setVisibility(initialData.visibility || 'public')
    }
  }, [initialData])

  function handleDragEnd(event) {
    const { active, over } = event

    if (active.id !== over?.id) {
      setArtists((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id)
        const newIndex = items.findIndex((i) => i.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
      setHasChanges(true)
    }
  }

  function handleAddArtist() {
    if (artists.length >= 5) {
      toast.error('You can only have 5 artists!')
      return
    }
    setArtists([
      ...artists,
      { id: `temp-${Date.now()}`, name: '', imageUrl: '', note: '' },
    ])
    setHasChanges(true)
  }

  function handleUpdateArtist(id, field, value) {
    setArtists(artists.map((a) => (a.id === id ? { ...a, [field]: value } : a)))
    setHasChanges(true)
  }

  function handleDeleteArtist(id) {
    setArtists(artists.filter((a) => a.id !== id))
    setHasChanges(true)
  }

  async function handleSave() {
    // Validate
    const validArtists = artists.filter((a) => a.name.trim())
    if (validArtists.length === 0) {
      toast.error('Add at least one artist!')
      return
    }

    setSaving(true)
    try {
      const data = {
        visibility,
        artists: validArtists.map((a, i) => ({
          name: a.name.trim(),
          imageUrl: a.imageUrl?.trim() || null,
          note: a.note?.trim() || null,
          rank: i + 1,
        })),
      }

      const response = await api.put('/topfive/me', data)
      setArtists(
        response.data.artists.map((a) => ({
          ...a,
          id: a.id,
        }))
      )
      setHasChanges(false)
      toast.success('Your Top 5 has been saved!')
      onSave?.(response.data)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const visibilityOptions = [
    { value: 'public', icon: Eye, label: 'Public' },
    { value: 'friends', icon: Users, label: 'Friends' },
    { value: 'private', icon: EyeOff, label: 'Private' },
  ]

  return (
    <div className="space-y-6">
      {/* Visibility selector */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {visibilityOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                setVisibility(opt.value)
                setHasChanges(true)
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                visibility === opt.value
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              <opt.icon className="w-4 h-4" />
              {opt.label}
            </button>
          ))}
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className="btn-primary flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>

      {/* Artists list */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={artists} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {artists.map((artist, index) => (
              <SortableArtist
                key={artist.id}
                artist={artist}
                index={index}
                onUpdate={handleUpdateArtist}
                onDelete={handleDeleteArtist}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Add artist button */}
      {artists.length < 5 && (
        <button
          onClick={handleAddArtist}
          className="w-full py-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-gray-500 dark:text-gray-400 hover:border-primary-500 hover:text-primary-500 transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Artist ({artists.length}/5)
        </button>
      )}

      {/* Empty state */}
      {artists.length === 0 && (
        <div className="text-center py-12">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <Image className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Create Your Top 5
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Add your favorite musicians and drag to reorder them
          </p>
        </div>
      )}
    </div>
  )
}
