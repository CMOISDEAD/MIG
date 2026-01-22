'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import * as z from 'zod';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/user.store';

const formSchema = z.object({
  roomName: z
    .string()
    .min(5, 'Room name must be at least 5 characters.')
    .max(32, 'Room Name must be at most 32 characters.'),
  participantName: z
    .string()
    .min(3, 'Participant Name must be at least 3 characters.')
    .max(50, 'Participant Name must be at most 50 characters.'),
});

export function JoinForm() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      roomName: '',
      participantName: '',
    },
  });

  const router = useRouter();
  const setIdentity = useUserStore((s) => s.setIdentity);

  function onSubmit(data: z.infer<typeof formSchema>) {
    const { roomName, participantName } = data;
    try {
      setIdentity(participantName);
      router.push(`/room/${roomName}/`);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <Card className="absolute bottom-5 right-5 w-full sm:max-w-md z-[100]">
      <CardHeader>
        <CardTitle>Join Room</CardTitle>
        <CardDescription>
          Fill all the field to join in the room.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-rhf-demo" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="roomName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-rhf-demo-title">
                    Room Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="form-rhf-demo-title"
                    aria-invalid={fieldState.invalid}
                    placeholder="Test Room"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="participantName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-rhf-demo-title">
                    Participant Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="form-rhf-demo-title"
                    aria-invalid={fieldState.invalid}
                    placeholder="Test User"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button type="submit" form="form-rhf-demo">
            join
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
