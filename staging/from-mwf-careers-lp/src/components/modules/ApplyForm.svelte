<script lang="ts">
	/**
	 * ApplyForm
	 *
	 * Application form: field state, UTM capture, validation and submit through the submitApplication stub.
	 *
	 * @module components
	 * @component ApplyForm
	 * @author Bob Moore <bob.moore@midwestfamilymadison.com>
	 * @version 1.0.0
	 */
	import { onMount } from 'svelte';
	import '@styles/components/apply-form.scss';
	import { applyRole } from '@src/lib/applyRole.svelte';
	import { submitApplication } from '@src/lib/submitApplication';
	import { utmFromSearch, TRACKING_PARAMS } from '@src/lib/utm';

	interface Props {
		roles: { id: string; title: string }[];
		label?: string;
	}

	let { roles, label = 'Position' }: Props = $props();

	const GENERAL = 'General interest — keep me in mind';
	const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
	const RESUME_TYPES = /\.(pdf|docx?)$/i;

	const uid = $props.id();
	const fieldId = (name: string) => `${uid}-${name}`;
	const errorId = (name: string) => `${uid}-${name}-error`;

	let role = $state(roles[0]?.title ?? GENERAL);
	let tracking = $state<Record<string, string>>({});
	let errors = $state<Record<string, string>>({});
	let pending = $state(false);
	let formError = $state('');
	let done = $state(false);
	let successPanel = $state<HTMLDivElement | undefined>();
	let summary = $state<HTMLDivElement | undefined>();

	$effect(() => {
		if (applyRole.value) role = applyRole.value;
	});

	onMount(() => {
		tracking = utmFromSearch(window.location.search);
	});

	const errorList = $derived(Object.entries(errors));

	function validate(data: FormData): Record<string, string> {
		const found: Record<string, string> = {};
		if (!String(data.get('name') ?? '').trim())
			found.name = 'Enter your full name.';
		const email = String(data.get('email') ?? '').trim();
		if (!email) found.email = 'Enter your email address.';
		else if (!EMAIL.test(email))
			found.email = 'Enter a valid email address.';
		const resume = data.get('resume');
		if (
			resume instanceof File &&
			resume.name &&
			!RESUME_TYPES.test(resume.name)
		) {
			found.resume = 'Attach a PDF or Word document.';
		}
		return found;
	}

	async function onsubmit(event: SubmitEvent) {
		event.preventDefault();
		if (pending) return;
		const data = new FormData(event.currentTarget as HTMLFormElement);

		errors = validate(data);
		if (Object.keys(errors).length) {
			await Promise.resolve();
			summary?.focus();
			return;
		}

		pending = true;
		formError = '';
		const resume = data.get('resume');
		const result = await submitApplication({
			role,
			role_id: roles.find((job) => job.title === role)?.id,
			name: String(data.get('name')).trim(),
			email: String(data.get('email')).trim(),
			phone: String(data.get('phone') ?? '').trim() || undefined,
			resume: resume instanceof File && resume.name ? resume : undefined,
			landing_variant: 'a',
			...tracking,
		});
		pending = false;
		if (!result.ok) {
			errors = result.errors ?? {};
			formError = Object.keys(errors).length ? '' : (result.error ?? '');
			await Promise.resolve();
			summary?.focus();
			return;
		}
		done = true;

		(window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({
			event: 'application_submit',
			role,
			landing_variant: 'a',
		});
		await Promise.resolve();
		successPanel?.focus();
	}
</script>

<div class="apply-form">
	{#if done}
		<div
			class="apply-form__body apply-form__success"
			tabindex="-1"
			bind:this={successPanel}
		>
			<h2 class="apply-form__title">
				Thanks — a real person will review your application
			</h2>
			<p>[PLACEHOLDER: We'll be in touch within [X] business days.]</p>
		</div>
	{:else}
		<form class="apply-form__body" method="post" {onsubmit} novalidate>
			<div class="apply-form__head">
				<h2 class="apply-form__title">Apply in 2 minutes</h2>
				<p>
					A real person reviews every application. No cover letter
					required.
				</p>
			</div>

			{#if errorList.length > 0 || formError}
				<div
					class="apply-form__summary"
					role="alert"
					tabindex="-1"
					bind:this={summary}
				>
					{#if formError}
						<p>{formError}</p>
					{:else}
						<p>Please correct the following:</p>
						<ul>
							{#each errorList as [name, message] (name)}
								<li>
									<a href="#{fieldId(name)}">{message}</a>
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			{/if}

			<div class="apply-form__field">
				<label for={fieldId('name')}>Full name</label>
				<input
					id={fieldId('name')}
					name="name"
					type="text"
					autocomplete="name"
					required
					aria-describedby={errors.name ? errorId('name') : undefined}
					aria-invalid={errors.name ? 'true' : undefined}
				/>
				{#if errors.name}<p
						class="apply-form__error"
						id={errorId('name')}
					>
						{errors.name}
					</p>{/if}
			</div>

			<div class="apply-form__row">
				<div class="apply-form__field">
					<label for={fieldId('email')}>Email</label>
					<input
						id={fieldId('email')}
						name="email"
						type="email"
						autocomplete="email"
						required
						aria-describedby={errors.email
							? errorId('email')
							: undefined}
						aria-invalid={errors.email ? 'true' : undefined}
					/>
					{#if errors.email}<p
							class="apply-form__error"
							id={errorId('email')}
						>
							{errors.email}
						</p>{/if}
				</div>
				<div class="apply-form__field">
					<label for={fieldId('phone')}
						>Phone <span class="apply-form__hint">(optional)</span
						></label
					>
					<input
						id={fieldId('phone')}
						name="phone"
						type="tel"
						autocomplete="tel"
					/>
				</div>
			</div>

			<div class="apply-form__field">
				<label for={fieldId('role')}>{label}</label>
				<select id={fieldId('role')} name="role" bind:value={role}>
					{#each roles as job (job.id)}
						<option value={job.title}>{job.title}</option>
					{/each}
					<option value={GENERAL}>{GENERAL}</option>
				</select>
			</div>

			<div class="apply-form__field">
				<label for={fieldId('resume')}>
					Resume <span class="apply-form__hint">(PDF or Word)</span>
				</label>
				<input
					class="apply-form__file"
					id={fieldId('resume')}
					name="resume"
					type="file"
					accept=".pdf,.doc,.docx"
					aria-describedby={errors.resume
						? errorId('resume')
						: undefined}
					aria-invalid={errors.resume ? 'true' : undefined}
				/>
				{#if errors.resume}<p
						class="apply-form__error"
						id={errorId('resume')}
					>
						{errors.resume}
					</p>{/if}
			</div>

			{#each TRACKING_PARAMS as key (key)}
				<input type="hidden" name={key} value={tracking[key] ?? ''} />
			{/each}
			<input type="hidden" name="landing_variant" value="a" />

			<button
				class="button button--brand button--large"
				type="submit"
				disabled={pending}
			>
				{pending ? 'Submitting…' : 'Submit application'}
			</button>
			<p class="apply-form__eeo">
				Mid-West Family Madison is an Equal Opportunity Employer. We'll
				only use your info to contact you about this role.
			</p>
		</form>
	{/if}
</div>
